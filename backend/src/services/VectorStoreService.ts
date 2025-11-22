import { Pinecone } from '@pinecone-database/pinecone';
import { PineconeStore } from '@langchain/pinecone';
import { OpenAIEmbeddings } from '@langchain/openai';
import { Document } from '@langchain/core/documents';
import { MemoryVectorStore } from 'langchain/vectorstores/memory';
import { DocumentChunk, VectorSearchResult } from '../types';

export class VectorStoreService {
  private pineconeClient?: Pinecone;
  private pineconeIndex?: any;
  private embeddings: OpenAIEmbeddings;
  private useInMemory: boolean;
  private inMemoryStores: Map<string, MemoryVectorStore>;

  constructor(embeddings: OpenAIEmbeddings, pineconeApiKey?: string, pineconeEnvironment?: string, indexName?: string) {
    this.embeddings = embeddings;
    this.inMemoryStores = new Map();

    if (pineconeApiKey && pineconeEnvironment && indexName) {
      try {
        this.pineconeClient = new Pinecone({
          apiKey: pineconeApiKey,
        });
        this.pineconeIndex = this.pineconeClient.index(indexName);
        this.useInMemory = false;
        console.log('Using Pinecone vector store');
      } catch (error) {
        console.warn('Failed to initialize Pinecone, falling back to in-memory store:', error);
        this.useInMemory = true;
      }
    } else {
      console.log('Pinecone credentials not provided, using in-memory vector store');
      this.useInMemory = true;
    }
  }

  async upsertChunks(chunks: DocumentChunk[], sessionId: string): Promise<void> {
    try {
      const documents: Document[] = chunks.map((chunk) => ({
        pageContent: chunk.text,
        metadata: {
          id: chunk.id,
          source: chunk.metadata.source,
          section: chunk.metadata.section || '',
          sessionId,
        },
      }));

      if (this.useInMemory) {
        const vectorStore = await MemoryVectorStore.fromDocuments(
          documents,
          this.embeddings
        );
        this.inMemoryStores.set(sessionId, vectorStore);
      } else {
        await PineconeStore.fromDocuments(
          documents,
          this.embeddings,
          {
            pineconeIndex: this.pineconeIndex,
            namespace: sessionId,
          }
        );
      }
    } catch (error) {
      console.error('Error upserting chunks:', error);
      throw new Error('Failed to upsert chunks to vector store');
    }
  }

  async querySimilar(
    query: string,
    sessionId: string,
    k: number = 3
  ): Promise<VectorSearchResult[]> {
    try {
      let results: any[];

      if (this.useInMemory) {
        const vectorStore = this.inMemoryStores.get(sessionId);
        if (!vectorStore) {
          throw new Error(`No vector store found for session ${sessionId}`);
        }

        const searchResults = await vectorStore.similaritySearchWithScore(query, k);
        results = searchResults.map(([doc, score]) => ({
          document: doc,
          score,
        }));
      } else {
        const vectorStore = await PineconeStore.fromExistingIndex(
          this.embeddings,
          {
            pineconeIndex: this.pineconeIndex,
            namespace: sessionId,
          }
        );

        const searchResults = await vectorStore.similaritySearchWithScore(query, k);
        results = searchResults.map(([doc, score]) => ({
          document: doc,
          score,
        }));
      }

      return results.map((result) => ({
        id: result.document.metadata.id || '',
        score: result.score,
        text: result.document.pageContent,
        metadata: {
          source: result.document.metadata.source,
          section: result.document.metadata.section,
        },
      }));
    } catch (error) {
      console.error('Error querying similar documents:', error);
      throw new Error('Failed to query similar documents');
    }
  }

  async deleteSession(sessionId: string): Promise<void> {
    try {
      if (this.useInMemory) {
        this.inMemoryStores.delete(sessionId);
      } else {
        await this.pineconeIndex.namespace(sessionId).deleteAll();
      }
    } catch (error) {
      console.error('Error deleting session:', error);
      throw new Error('Failed to delete session');
    }
  }
}
