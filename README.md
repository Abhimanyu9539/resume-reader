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

## 🐳 Docker Setup (Recommended)

The easiest way to run this application is using Docker. This method requires no Node.js installation and handles all dependencies automatically.

### Prerequisites

- [Docker](https://docs.docker.com/get-docker/) 20.10+
- [Docker Compose](https://docs.docker.com/compose/install/) 2.0+
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

### Quick Start with Docker

1. **Clone the repository**

```bash
cd e:\LLMOps\resume-reader
```

2. **Create environment file**

```bash
copy .env.example .env
```

Edit `.env` and add your OpenAI API key:

```env
OPENAI_API_KEY=sk-your-openai-key-here
```

3. **Start the application**

```bash
docker-compose up -d
```

That's it! The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001

### Docker Commands

```bash
# Start services in detached mode
docker-compose up -d

# View logs
docker-compose logs -f

# View logs for specific service
docker-compose logs -f backend
docker-compose logs -f frontend

# Stop services
docker-compose down

# Stop and remove volumes (clears uploaded files and database)
docker-compose down -v

# Rebuild after code changes
docker-compose up -d --build

# Access backend container shell
docker-compose exec backend sh

# Access frontend container shell
docker-compose exec frontend sh
```

### Data Persistence

Docker volumes are used to persist data across container restarts:
- **uploads**: Stores uploaded resume and job description files
- **database**: Stores SQLite session database

To backup your data:
```bash
docker-compose down
docker run --rm -v resume-reader_database:/data -v ${PWD}:/backup alpine tar czf /backup/database-backup.tar.gz -C /data .
docker run --rm -v resume-reader_uploads:/data -v ${PWD}:/backup alpine tar czf /backup/uploads-backup.tar.gz -C /data .
```

---

## Setup Instructions

If you prefer to run without Docker, follow these instructions:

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

### Docker Issues

See the [Docker Troubleshooting](#docker-troubleshooting) section above for Docker-specific issues.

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

Ensure the backend is running on port 3001 and frontend on port 3000. The Vite proxy (or nginx in Docker) handles CORS automatically.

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

## Docker Deployment

### Production Deployment

For production deployment with Docker:

1. **Set production environment variables**

```env
NODE_ENV=production
OPENAI_API_KEY=your-production-key
PINECONE_API_KEY=your-pinecone-key  # Recommended for production
PINECONE_ENVIRONMENT=your-environment
PINECONE_INDEX_NAME=jobtalk-resume-index
```

2. **Build and deploy**

```bash
# Build production images
docker-compose build

# Start in production mode
docker-compose up -d

# Monitor logs
docker-compose logs -f
```

3. **Health Checks**

Both services include health checks:
- Backend: `http://localhost:3001/health`
- Frontend: `http://localhost:3000`

Check service health:
```bash
docker-compose ps
```

### Scaling Considerations

To scale the application:

```bash
# Scale backend to 3 instances
docker-compose up -d --scale backend=3

# Use a load balancer (nginx/traefik) in front of backend instances
```

### Docker Troubleshooting

**Build fails:**
```bash
# Clear Docker cache and rebuild
docker-compose build --no-cache
```

**Container won't start:**
```bash
# Check logs
docker-compose logs backend
docker-compose logs frontend

# Verify environment variables
docker-compose config
```

**Port conflicts:**
```bash
# Change ports in docker-compose.yml
ports:
  - "8000:80"  # Frontend on port 8000
  - "8001:3001"  # Backend on port 8001
```

**Volume issues:**
```bash
# Remove all volumes and start fresh
docker-compose down -v
docker-compose up -d
```

## Future Enhancements

- [x] Docker containerization for easy deployment
- [ ] Multi-resume batch processing
- [ ] Export analysis reports to PDF
- [ ] Advanced filtering (by skills, experience level)
- [ ] Resume ranking dashboard
- [ ] Integration with ATS systems
- [ ] Custom scoring weights
- [ ] Multi-language support
- [ ] Kubernetes deployment manifests

## License

MIT

## Support

For issues or questions, please open a GitHub issue or contact the development team.

---

Built with by Principal AI Engineers using LangChain + OpenAI + Pinecone
