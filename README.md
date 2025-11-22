# Jobtalk AI Resume Screening Tool

A production-ready, full-stack application that intelligently matches resumes to job descriptions using **strict RAG (Retrieval Augmented Generation)** architecture with LangChain, OpenAI GPT-4o, and Pinecone vector database.

## Features

- **AI-Powered Resume Analysis**: Calculate match scores (0-100) with detailed strengths and gaps analysis
- **RAG-Enabled Chat**: Ask context-aware questions about candidates using vector similarity search
- **Smart Document Processing**: PDF and TXT file parsing with intelligent text chunking
- **Modern UI**: Beautiful, responsive React interface with Tailwind CSS
- **Flexible Vector Storage**: Production Pinecone support with in-memory fallback for local testing

## Architecture

This application follows **strict RAG principles** - NO lazy context dumping:

```
Parse → Chunk → Embed → Store → Query → Retrieve → Generate
```

### Tech Stack

**Frontend:**
- React 18 with TypeScript
- Vite for blazing-fast builds
- Tailwind CSS for styling
- Zustand for state management
- Lucide React for icons
- Axios for API calls

**Backend:**
- Node.js with Express & TypeScript
- LangChain for RAG pipeline orchestration
- OpenAI GPT-4o for analysis and chat
- OpenAI text-embedding-3-small for embeddings
- Pinecone for vector storage (with in-memory fallback)
- pdf-parse for PDF extraction
- multer for file uploads

## Project Structure

```
jobtalk-ai-resume-screening/
├── backend/
│   ├── src/
│   │   ├── controllers/      # Request handlers
│   │   ├── services/          # Core business logic
│   │   │   ├── OpenAIService.ts
│   │   │   ├── VectorStoreService.ts
│   │   │   └── FileParserService.ts
│   │   ├── routes/            # API routes
│   │   ├── types/             # TypeScript interfaces
│   │   └── index.ts           # Server entry point
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/        # React components
│   │   │   ├── FileUpload.tsx
│   │   │   ├── AnalysisResults.tsx
│   │   │   └── ChatInterface.tsx
│   │   ├── services/          # API client
│   │   ├── store/             # Zustand state management
│   │   ├── types/             # TypeScript interfaces
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
├── data/                      # Sample test files
│   ├── sample-resume.txt
│   └── sample-job-description.txt
├── .env.example
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js 18+ and npm
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))
- (Optional) Pinecone API key for production vector storage

### Installation

1. **Clone the repository**

```bash
cd e:\LLMOps\resume-reader
```

2. **Create environment file**

```bash
cp .env.example .env
```

Edit `.env` and add your API keys:

```env
OPENAI_API_KEY=sk-your-openai-key-here
PINECONE_API_KEY=your-pinecone-key-here          # Optional
PINECONE_ENVIRONMENT=your-pinecone-environment    # Optional
PINECONE_INDEX_NAME=jobtalk-resume-index          # Optional
PORT=3001
```

**Note:** If you don't provide Pinecone credentials, the app automatically uses an in-memory vector store for local testing.

3. **Install dependencies**

```bash
npm run install:all
```

This installs dependencies for both backend and frontend.

### Running the Application

**Development Mode (Recommended):**

Run both backend and frontend concurrently:

```bash
npm run dev
```

Or run them separately:

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

**Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Health check: http://localhost:3001/health

### Production Build

```bash
# Build both frontend and backend
npm run build

# Start backend in production
cd backend
npm start
```

## API Endpoints

### POST `/api/analyze`

Analyzes a resume against a job description.

**Request:**
- `Content-Type: multipart/form-data`
- `resume`: File (PDF or TXT)
- `jobDescription`: File (PDF or TXT)

**Response:**
```json
{
  "result": {
    "matchScore": 85,
    "candidateName": "John Doe",
    "summary": "Strong technical match with relevant experience...",
    "strengths": [
      "7+ years full-stack development experience",
      "Expert in React, TypeScript, and Node.js",
      "AWS cloud experience"
    ],
    "gaps": [
      "No AI/ML integration experience mentioned",
      "Limited GraphQL experience"
    ]
  },
  "sessionId": "uuid-v4-session-id"
}
```

### POST `/api/chat`

Sends a chat message with RAG-based context retrieval.

**Request:**
```json
{
  "message": "What programming languages does the candidate know?",
  "sessionId": "uuid-v4-session-id",
  "history": [
    {
      "role": "user",
      "content": "Previous question"
    },
    {
      "role": "assistant",
      "content": "Previous answer"
    }
  ]
}
```

**Response:**
```json
{
  "message": "Based on the resume, the candidate is proficient in JavaScript, TypeScript, Python, and Java.",
  "relevantChunks": [
    "TECHNICAL SKILLS\nLanguages: JavaScript, TypeScript, Python, Java..."
  ]
}
```

## How RAG Works in This Application

1. **Document Ingestion** ([FileParserService.ts](backend/src/services/FileParserService.ts))
   - Extract text from PDF/TXT files
   - Split text into 500-character chunks with 50-character overlap
   - Infer document sections (skills, experience, education)

2. **Embedding Generation** ([OpenAIService.ts](backend/src/services/OpenAIService.ts))
   - Convert text chunks to 1536-dimension vectors using `text-embedding-3-small`

3. **Vector Storage** ([VectorStoreService.ts](backend/src/services/VectorStoreService.ts))
   - Store embeddings in Pinecone (or in-memory store)
   - Namespace by session ID for isolation

4. **Retrieval** (on chat query)
   - Embed user question
   - Perform cosine similarity search
   - Retrieve top 3 most relevant chunks

5. **Generation** ([OpenAIService.ts](backend/src/services/OpenAIService.ts))
   - Send retrieved context + question to GPT-4o
   - Generate contextually accurate answer

## Testing

1. **Use Sample Files**

   The `data/` folder contains sample resume and job description files for testing.

2. **Upload Files**
   - Navigate to http://localhost:3000
   - Drag & drop or click to upload files
   - Click "Analyze Match"

3. **Review Analysis**
   - View match score (0-100)
   - Read strengths and gaps
   - Review summary

4. **Chat with RAG**
   - Ask questions like:
     - "What is the candidate's experience with AWS?"
     - "Does the candidate have GraphQL experience?"
     - "What certifications does the candidate have?"
   - Observe context-aware responses

## Configuration Options

### LangChain Text Splitter

Adjust chunking in [FileParserService.ts:11](backend/src/services/FileParserService.ts#L11):

```typescript
this.textSplitter = new RecursiveCharacterTextSplitter({
  chunkSize: 500,        // Adjust chunk size
  chunkOverlap: 50,      // Adjust overlap
  separators: ['\n\n', '\n', '. ', ' ', ''],
});
```

### OpenAI Models

Change models in [OpenAIService.ts](backend/src/services/OpenAIService.ts):

```typescript
// For analysis
modelName: 'gpt-4o'  // or 'gpt-4-turbo', 'gpt-3.5-turbo'

// For embeddings
modelName: 'text-embedding-3-small'  // or 'text-embedding-3-large'
```

### Vector Search

Adjust retrieval count in [ChatController.ts:24](backend/src/controllers/ChatController.ts#L24):

```typescript
const relevantDocs = await this.vectorStoreService.querySimilar(
  message,
  sessionId,
  3  // Change to retrieve more/fewer chunks
);
```

## Troubleshooting

### TypeScript Errors on First Install

If you see TypeScript errors, install dependencies first:

```bash
cd backend && npm install
cd ../frontend && npm install
```

### Pinecone Connection Issues

If Pinecone fails, the app automatically falls back to in-memory storage. Check console logs:

```
Using in-memory vector store
```

### CORS Errors

Ensure the backend is running on port 3001 and frontend on port 3000. The Vite proxy handles CORS automatically.

### File Upload Fails

- Check file size (max 10MB)
- Ensure file format is PDF or TXT
- Verify the file contains extractable text (not scanned images)

## Performance Considerations

- **Chunk Size**: Smaller chunks = more precise retrieval but more API calls
- **Overlap**: Prevents context loss at chunk boundaries
- **Top K**: More chunks = better context but higher token usage
- **Embedding Model**: `text-embedding-3-small` balances cost and quality

## Security Best Practices

- Never commit `.env` file
- Use environment variables for all secrets
- Validate and sanitize file uploads
- Implement rate limiting for production
- Add authentication for multi-user scenarios

## Future Enhancements

- [ ] Multi-resume batch processing
- [ ] Export analysis reports to PDF
- [ ] Advanced filtering (by skills, experience level)
- [ ] Resume ranking dashboard
- [ ] Integration with ATS systems
- [ ] Custom scoring weights
- [ ] Multi-language support

## License

MIT

## Support

For issues or questions, please open a GitHub issue or contact the development team.

---

Built with by Principal AI Engineers using LangChain + OpenAI + Pinecone
