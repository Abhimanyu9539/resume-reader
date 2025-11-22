# Jobtalk AI Architecture Documentation

This document details the technical architecture of the RAG-enabled resume screening system.

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         Frontend (React)                        │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │ FileUpload   │  │  Analysis    │  │   ChatInterface      │  │
│  │  Component   │  │  Results     │  │   (RAG-powered)      │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
│         │                  │                      │              │
│         └──────────────────┴──────────────────────┘              │
│                            │                                     │
│                    Zustand Store                                │
│                            │                                     │
└────────────────────────────┼─────────────────────────────────────┘
                             │
                    Axios API Client
                             │
┌────────────────────────────┼─────────────────────────────────────┐
│                    Backend API (Express)                        │
│                            │                                     │
│         ┌──────────────────┴──────────────────┐                 │
│         │                                     │                 │
│  ┌──────▼──────┐                    ┌────────▼────────┐         │
│  │  /analyze   │                    │     /chat       │         │
│  │  Endpoint   │                    │    Endpoint     │         │
│  └──────┬──────┘                    └────────┬────────┘         │
│         │                                    │                  │
│  ┌──────▼────────────────┐          ┌────────▼────────┐         │
│  │ AnalyzeController     │          │ ChatController  │         │
│  │                       │          │                 │         │
│  │ 1. Parse Files        │          │ 1. Get Query    │         │
│  │ 2. Analyze Match      │          │ 2. Vector Search│         │
│  │ 3. Chunk & Embed      │          │ 3. Build Context│         │
│  │ 4. Store Vectors      │          │ 4. Call LLM     │         │
│  └───────────────────────┘          └─────────────────┘         │
│         │                                    │                  │
└─────────┼────────────────────────────────────┼──────────────────┘
          │                                    │
          │         Service Layer              │
          │                                    │
┌─────────┼────────────────────────────────────┼──────────────────┐
│         │                                    │                  │
│  ┌──────▼──────────┐   ┌───────────────┐   ┌▼────────────────┐ │
│  │ FileParser      │   │  VectorStore  │   │   OpenAI        │ │
│  │   Service       │   │   Service     │   │   Service       │ │
│  │                 │   │               │   │                 │ │
│  │ • PDF Parse     │   │ • Upsert      │   │ • Embeddings    │ │
│  │ • Text Chunk    │   │ • Query       │   │ • Analysis      │ │
│  │ • Section Infer │   │ • Delete      │   │ • Chat          │ │
│  └─────────────────┘   └───────┬───────┘   └─────────────────┘ │
│                                │                                │
└────────────────────────────────┼────────────────────────────────┘
                                 │
                     ┌───────────┴────────────┐
                     │                        │
            ┌────────▼────────┐      ┌────────▼────────┐
            │   Pinecone      │      │   In-Memory     │
            │  Vector Store   │      │  Vector Store   │
            │  (Production)   │      │   (Testing)     │
            └─────────────────┘      └─────────────────┘
```

## Data Flow

### 1. Resume Analysis Flow

```
User Upload (Resume + Job Desc)
        │
        ▼
FileParserService.parseFile()
        │
        ├─► Extract text from PDF/TXT
        │
        ▼
OpenAIService.analyzeResumeMatch()
        │
        ├─► Send full texts to GPT-4o
        ├─► Receive structured analysis
        │   {matchScore, strengths, gaps, summary}
        │
        ▼
FileParserService.chunkText()
        │
        ├─► Split into 500-char chunks
        ├─► 50-char overlap
        ├─► Infer sections (skills/experience/education)
        │
        ▼
OpenAIService.getEmbedding()
        │
        ├─► Convert chunks to vectors (1536-dim)
        │
        ▼
VectorStoreService.upsertChunks()
        │
        ├─► Store in Pinecone namespace (sessionId)
        ├─► OR store in MemoryVectorStore
        │
        ▼
Response to User
{result: AnalysisResult, sessionId: UUID}
```

### 2. RAG Chat Flow (Strict RAG - No Lazy Loading)

```
User Question
        │
        ▼
OpenAIService.getEmbedding(question)
        │
        ├─► Convert question to vector
        │
        ▼
VectorStoreService.querySimilar()
        │
        ├─► Cosine similarity search
        ├─► Retrieve top K=3 chunks
        │
        ▼
Build Context Array
        │
        ├─► Extract text from top 3 chunks
        ├─► Format as context string
        │
        ▼
OpenAIService.getChatCompletion()
        │
        ├─► System Prompt: "Answer ONLY from context"
        ├─► Context: [chunk1, chunk2, chunk3]
        ├─► User Question
        ├─► History (for multi-turn)
        │
        ▼
GPT-4o Generation
        │
        ├─► Context-grounded answer
        │
        ▼
Response to User
{message: string, relevantChunks: string[]}
```

## Technology Stack Details

### Backend Dependencies

```json
{
  "langchain": "^0.1.20",              // RAG orchestration
  "@langchain/openai": "^0.0.19",      // OpenAI integration
  "@langchain/pinecone": "^0.0.3",     // Pinecone vector store
  "@langchain/core": "^0.1.17",        // Core abstractions
  "@pinecone-database/pinecone": "^2.0.1", // Pinecone client
  "express": "^4.18.2",                // Web framework
  "multer": "^1.4.5-lts.1",            // File uploads
  "pdf-parse": "^1.1.1"                // PDF extraction
}
```

### Frontend Dependencies

```json
{
  "react": "^18.2.0",                  // UI framework
  "zustand": "^4.4.7",                 // State management
  "axios": "^1.6.2",                   // HTTP client
  "lucide-react": "^0.294.0",          // Icons
  "tailwindcss": "^3.3.6"              // Styling
}
```

## LangChain Integration Points

### 1. Text Splitting (FileParserService)

```typescript
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import { Document } from '@langchain/core/documents';

const textSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: 500,
  chunkOverlap: 50,
  separators: ['\n\n', '\n', '. ', ' ', ''],
});

const docs = await textSplitter.splitDocuments([langchainDoc]);
```

### 2. Embeddings (OpenAIService)

```typescript
import { OpenAIEmbeddings } from '@langchain/openai';

const embeddings = new OpenAIEmbeddings({
  modelName: 'text-embedding-3-small',
  openAIApiKey: apiKey,
});

const vector = await embeddings.embedQuery(text);
```

### 3. Vector Store (VectorStoreService)

```typescript
import { PineconeStore } from '@langchain/pinecone';
import { MemoryVectorStore } from 'langchain/vectorstores/memory';

// Production
await PineconeStore.fromDocuments(documents, embeddings, {
  pineconeIndex: index,
  namespace: sessionId,
});

// Development
const vectorStore = await MemoryVectorStore.fromDocuments(
  documents,
  embeddings
);
```

### 4. Chat Models (OpenAIService)

```typescript
import { ChatOpenAI } from '@langchain/openai';
import { HumanMessage, SystemMessage, AIMessage } from '@langchain/core/messages';

const chatModel = new ChatOpenAI({
  modelName: 'gpt-4o',
  temperature: 0.7,
});

const response = await chatModel.invoke([
  new SystemMessage(systemPrompt),
  new HumanMessage(userMessage),
]);
```

## RAG Implementation Details

### Why This is TRUE RAG (Not Lazy Loading)

❌ **What we DON'T do (Lazy RAG):**
```typescript
// BAD: Dumping entire resume in context
const prompt = `Resume: ${entireResumeText}\n\nQuestion: ${question}`;
```

✅ **What we DO (Strict RAG):**
```typescript
// 1. Chunk documents
const chunks = await fileParserService.chunkText(text, 'resume');

// 2. Generate embeddings
const embeddings = await Promise.all(
  chunks.map(chunk => openAIService.getEmbedding(chunk.text))
);

// 3. Store in vector DB
await vectorStoreService.upsertChunks(chunks, sessionId);

// 4. On query: Retrieve only relevant chunks
const relevantChunks = await vectorStoreService.querySimilar(
  question,
  sessionId,
  3  // Top 3 only
);

// 5. Send ONLY retrieved context to LLM
const answer = await openAIService.getChatCompletion(
  question,
  relevantChunks.map(c => c.text),
  history
);
```

### Chunking Strategy

**RecursiveCharacterTextSplitter Parameters:**

- **chunkSize: 500** - Small enough for precision, large enough for context
- **chunkOverlap: 50** - Prevents losing context at boundaries (10% overlap)
- **separators: ['\n\n', '\n', '. ', ' ', '']** - Preserves semantic boundaries

**Why these values?**
- GPT-4o context window: 128k tokens
- Average chunk: ~125 tokens (500 chars / 4)
- 3 chunks retrieved: ~375 tokens
- Leaves plenty of room for system prompt, question, and history

### Vector Search Parameters

```typescript
const k = 3;  // Top-K retrieval
```

**Why K=3?**
- Balance between context quality and token usage
- Empirically sufficient for most resume questions
- Prevents context pollution with irrelevant chunks

### Section Inference

The system automatically infers document sections:

```typescript
private inferSection(text: string): 'skills' | 'experience' | 'education' | undefined {
  // Keyword matching logic
  if (text.includes('skills')) return 'skills';
  if (text.includes('experience')) return 'experience';
  if (text.includes('education')) return 'education';
  return undefined;
}
```

This metadata can be used for:
- Filtered retrieval (e.g., "only search skills section")
- Enhanced context understanding
- Future weighted search

## State Management (Frontend)

### Zustand Store Structure

```typescript
interface AppState {
  sessionId: string | null;           // UUID from analysis
  analysisResult: AnalysisResult | null;  // Match score, strengths, gaps
  chatHistory: ChatMessage[];         // Full conversation history
  isAnalyzing: boolean;               // Loading state
  isChatting: boolean;                // Chat loading state

  // Actions
  setSessionId: (id: string) => void;
  setAnalysisResult: (result: AnalysisResult) => void;
  addChatMessage: (msg: ChatMessage) => void;
  reset: () => void;
}
```

**Why Zustand?**
- Minimal boilerplate vs Redux
- No providers needed
- TypeScript-first
- Excellent DevTools

## Security Considerations

### File Upload Security

```typescript
const upload = multer({
  storage: memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },  // 10MB max
  fileFilter: (req, file, cb) => {
    const allowed = ['application/pdf', 'text/plain'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  },
});
```

### Environment Variables

- Never commit `.env`
- Use `.env.example` as template
- Validate required keys on startup

### API Security (Production Recommendations)

- Add rate limiting (express-rate-limit)
- Implement authentication (JWT)
- Use HTTPS in production
- Sanitize user inputs
- Add CORS whitelist

## Performance Optimizations

### 1. Parallel Processing

```typescript
// Analyze + Index in parallel
const [analysisResult] = await Promise.all([
  openAIService.analyzeResumeMatch(resume, jobDesc),
  (async () => {
    const chunks = await fileParserService.chunkText(resume, 'resume');
    await vectorStoreService.upsertChunks(chunks, sessionId);
  })(),
]);
```

### 2. In-Memory Store for Testing

Eliminates network latency during development:

```typescript
if (!pineconeApiKey) {
  this.useInMemory = true;
  this.inMemoryStores = new Map<string, MemoryVectorStore>();
}
```

### 3. Embedding Caching (Future Enhancement)

LangChain supports embedding caching to avoid re-computing vectors:

```typescript
import { CacheBackedEmbeddings } from 'langchain/embeddings/cache_backed';
```

## Error Handling

### Backend Error Flow

```typescript
try {
  // Operation
} catch (error) {
  console.error('Context-specific error:', error);
  throw new Error('User-friendly error message');
}
```

### Frontend Error Handling

```typescript
try {
  await analyzeResume(resume, jobDesc);
} catch (error) {
  alert('Failed to analyze resume. Please try again.');
}
```

## Testing Strategy

### Unit Tests (Recommended Setup)

```typescript
// Backend: Jest
describe('FileParserService', () => {
  it('should chunk text with correct overlap', async () => {
    const service = new FileParserService();
    const chunks = await service.chunkText(sampleText, 'resume');
    expect(chunks.length).toBeGreaterThan(0);
  });
});

// Frontend: Vitest
describe('ChatInterface', () => {
  it('should display messages', () => {
    render(<ChatInterface messages={mockMessages} />);
    expect(screen.getByText('Test message')).toBeInTheDocument();
  });
});
```

### Integration Tests

Test complete RAG pipeline:

```typescript
describe('RAG Pipeline', () => {
  it('should retrieve relevant context for question', async () => {
    const sessionId = await uploadAndAnalyze(resume, jobDesc);
    const response = await chatQuery('What skills?', sessionId);
    expect(response.relevantChunks).toBeDefined();
    expect(response.message).toContain('JavaScript');
  });
});
```

## Deployment

### Environment-Specific Configs

**Development:**
- In-memory vector store
- Verbose logging
- No rate limiting

**Production:**
- Pinecone vector store
- Error logging only
- Rate limiting enabled
- HTTPS enforced

### Recommended Platforms

- **Frontend:** Vercel, Netlify
- **Backend:** Railway, Render, AWS ECS
- **Database:** Pinecone (managed)

## Monitoring & Observability

### Recommended Tools

- **LangChain Callbacks:** Track token usage, latency
- **OpenAI Usage Dashboard:** Monitor API costs
- **Sentry:** Error tracking
- **LogRocket:** Frontend session replay

### Key Metrics

- Average analysis time
- Chat response latency
- Vector search performance
- Token usage per query
- Error rates

## Future Enhancements

### 1. Advanced RAG Techniques

- **Hybrid Search:** Combine vector + keyword search
- **Re-ranking:** Use cross-encoder for better relevance
- **Query Expansion:** Expand user questions with LLM

### 2. Multi-Modal Support

- Extract text from images (OCR)
- Process scanned PDFs
- Support DOCX format

### 3. Analytics Dashboard

- Resume ranking leaderboard
- Skill distribution charts
- Experience level filtering

### 4. Batch Processing

- Upload multiple resumes
- Compare candidates side-by-side
- Export comparison reports

---

**Last Updated:** 2024
**Version:** 1.0.0
