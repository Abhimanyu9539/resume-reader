# Resume Reader

AI-powered resume screening tool that matches resumes to job descriptions using OpenAI GPT-5-nano and RAG architecture.

## Features

- AI-powered resume analysis with match scores (0-100)
- RAG-enabled chat for context-aware questions
- PDF and TXT file support
- Modern React UI with Tailwind CSS

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/)
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))

## Quick Start

### 1. Create `.env` File

```bash
copy .env.example .env
```

Edit `.env` and add your OpenAI API key:

```env
OPENAI_API_KEY=sk-your-openai-key-here
```

### 2. Build and Run

```bash
docker-compose build
docker-compose up -d
```

### 3. Access Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

## Common Commands

```bash
# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild after changes
docker-compose up -d --build
```

## Local Development (Without Docker)

### Prerequisites

- Node.js 18+
- npm

### Setup

```bash
# Install dependencies
npm run install:all

# Run development servers
npm run dev
```

## Tech Stack

**Frontend**: React 18, TypeScript, Vite, Tailwind CSS

**Backend**: Node.js, Express, LangChain, OpenAI GPT-4o, Pinecone (optional)

## License

MIT
