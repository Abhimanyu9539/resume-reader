# Docker Setup Guide

## Environment Variables Setup

### 1. Create `.env` File

Create a `.env` file in the **root directory** (same location as `docker-compose.yml`):

```bash
# .env
OPENAI_API_KEY=your_openai_api_key_here
PINECONE_API_KEY=your_pinecone_api_key_here
PINECONE_ENVIRONMENT=your_pinecone_environment_here
PINECONE_INDEX_NAME=jobtalk-resume-index
```

> **Important**: Replace `your_openai_api_key_here` with your actual OpenAI API key. The Pinecone variables are optional.

### 2. Verify `.env` File Location

Ensure your `.env` file is in the same directory as `docker-compose.yml`:

```
resume-reader/
├── docker-compose.yml
├── .env              ← Your environment file here
├── backend/
└── frontend/
```

---

## Building Docker Images

### Build All Services

```bash
docker-compose build
```

### Build Specific Service

```bash
# Build only backend
docker-compose build backend

# Build only frontend
docker-compose build frontend
```

### Build Without Cache (Clean Build)

```bash
docker-compose build --no-cache
```

---

## Running with Environment Variables

### Start Services

Docker Compose automatically loads variables from `.env`:

```bash
# Start in detached mode (recommended)
docker-compose up -d

# Start with logs visible
docker-compose up
```

### Build and Run Together

```bash
docker-compose up -d --build
```

### Verify Environment Variables

Check if environment variables are correctly loaded:

```bash
# Check backend environment variables
docker exec resume-reader-backend env | grep -E "OPENAI|PINECONE"

# Or using docker-compose
docker-compose exec backend env | grep -E "OPENAI|PINECONE"
```

---

## Using a Different `.env` File

If your environment file has a different name or location:

```bash
docker-compose --env-file path/to/your/.env up -d
```

---

## Access Points

After starting the services:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **Health Check**: http://localhost:3001/health

---

## Stop Services

```bash
# Stop services
docker-compose down

# Stop and remove volumes (fresh start)
docker-compose down -v
```
