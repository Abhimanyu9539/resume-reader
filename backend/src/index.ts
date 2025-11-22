import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { createRoutes } from './routes';

// Load .env from the root directory
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

// Verify environment variables are loaded
console.log('Environment variables loaded:');
console.log('- OPENAI_API_KEY:', process.env.OPENAI_API_KEY ? '✓ Set' : '✗ Missing');
console.log('- PINECONE_API_KEY:', process.env.PINECONE_API_KEY ? '✓ Set' : '✗ Not set (will use in-memory)');
console.log('- PORT:', process.env.PORT || '3001 (default)');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

app.use('/api', createRoutes());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Jobtalk AI Resume Screening API is running' });
});

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});
