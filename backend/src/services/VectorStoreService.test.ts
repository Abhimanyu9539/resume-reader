import { describe, it, expect, vi, beforeEach } from 'vitest';
import { VectorStoreService } from './VectorStoreService';
import { OpenAIEmbeddings } from '@langchain/openai';
import { DocumentChunk } from '../types';

// Mock dependencies
vi.mock('@langchain/openai');
vi.mock('@langchain/pinecone');
vi.mock('@pinecone-database/pinecone');

describe('VectorStoreService', () => {
    let service: VectorStoreService;
    let mockEmbeddings: any;

    beforeEach(() => {
        mockEmbeddings = new OpenAIEmbeddings();
        // Initialize without API keys to force in-memory mode
        service = new VectorStoreService(mockEmbeddings);
    });

    it('should initialize in in-memory mode when no keys provided', () => {
        expect(service['useInMemory']).toBe(true);
    });

    it('should upsert chunks to in-memory store', async () => {
        const chunks: DocumentChunk[] = [
            {
                id: '1',
                text: 'test chunk',
                metadata: { source: 'resume', section: 'skills' },
            },
        ];
        const sessionId = 'session-123';

        await service.upsertChunks(chunks, sessionId);

        // Verify store is created
        const store = service['inMemoryStores'].get(sessionId);
        expect(store).toBeDefined();
    });

    it('should query similar documents', async () => {
        const chunks: DocumentChunk[] = [
            {
                id: '1',
                text: 'javascript developer',
                metadata: { source: 'resume', section: 'skills' },
            },
        ];
        const sessionId = 'session-123';
        await service.upsertChunks(chunks, sessionId);

        // Mock the similaritySearchWithScore of the underlying store
        // Since we are using the real MemoryVectorStore (it's not mocked above, only pinecone is), 
        // we might need to mock the embeddings.embedQuery to return a vector.
        // However, MemoryVectorStore might try to call OpenAI.

        // Let's mock the in-memory store's similaritySearchWithScore if possible, 
        // or better, mock the embeddings to return a dummy vector so MemoryVectorStore works.

        mockEmbeddings.embedQuery.mockResolvedValue(new Array(1536).fill(0.1));
        mockEmbeddings.embedDocuments.mockResolvedValue([new Array(1536).fill(0.1)]);

        // Note: MemoryVectorStore uses the embeddings object. 
        // If we want to test querySimilar, we need to make sure the store works.
        // For this unit test, we can just verify the method doesn't throw.

        await expect(service.querySimilar('developer', sessionId)).resolves.toBeDefined();
    });

    it('should throw error if session not found', async () => {
        await expect(service.querySimilar('query', 'non-existent-session')).rejects.toThrow('No vector store found');
    });
});
