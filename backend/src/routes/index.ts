import { Router } from 'express';
import multer from 'multer';
import { AnalyzeController } from '../controllers/AnalyzeController';
import { ChatController } from '../controllers/ChatController';
import { SessionController } from '../controllers/SessionController';
import { OpenAIService } from '../services/OpenAIService';
import { VectorStoreService } from '../services/VectorStoreService';
import { FileParserService } from '../services/FileParserService';
import { SessionService } from '../services/SessionService';

const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'text/plain'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only PDF and TXT files are allowed.'));
    }
  },
});

export function createRoutes(): Router {
  const router = Router();

  const openAIService = new OpenAIService(process.env.OPENAI_API_KEY!);
  const vectorStoreService = new VectorStoreService(
    openAIService.getEmbeddingsModel(),
    process.env.PINECONE_API_KEY,
    process.env.PINECONE_ENVIRONMENT,
    process.env.PINECONE_INDEX_NAME
  );
  const fileParserService = new FileParserService();
  const sessionService = new SessionService();

  const analyzeController = new AnalyzeController(
    openAIService,
    vectorStoreService,
    fileParserService,
    sessionService
  );
  const chatController = new ChatController(
    openAIService,
    vectorStoreService,
    sessionService
  );
  const sessionController = new SessionController(sessionService);

  router.post(
    '/analyze',
    upload.fields([
      { name: 'resume', maxCount: 1 },
      { name: 'jobDescription', maxCount: 1 },
    ]),
    (req, res) => analyzeController.analyze(req, res)
  );

  router.post('/chat', (req, res) => chatController.chat(req, res));

  // Session routes
  router.get('/sessions', (req, res) => sessionController.listSessions(req, res));
  router.get('/sessions/:id', (req, res) => sessionController.getSession(req, res));
  router.delete('/sessions/:id', (req, res) => sessionController.deleteSession(req, res));

  return router;
}
