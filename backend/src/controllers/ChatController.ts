import { Request, Response } from 'express';
import { OpenAIService } from '../services/OpenAIService';
import { VectorStoreService } from '../services/VectorStoreService';
import { ChatRequest } from '../types';
import { SessionService } from '../services/SessionService';

export class ChatController {
  constructor(
    private openAIService: OpenAIService,
    private vectorStoreService: VectorStoreService,
    private sessionService: SessionService
  ) { }

  async chat(req: Request, res: Response): Promise<void> {
    try {
      const { message, history, sessionId } = req.body as ChatRequest;

      if (!message || !sessionId) {
        res.status(400).json({ error: 'Message and sessionId are required' });
        return;
      }

      // Save user message
      await this.sessionService.addMessage(sessionId, 'user', message);

      const relevantDocs = await this.vectorStoreService.querySimilar(
        message,
        sessionId,
        3
      );

      if (relevantDocs.length === 0) {
        res.status(404).json({
          error: 'No context found for this session. Please analyze a resume first.'
        });
        return;
      }

      const context = relevantDocs.map(doc => doc.text);

      const response = await this.openAIService.getChatCompletion(
        message,
        context,
        history || []
      );

      // Save assistant response
      await this.sessionService.addMessage(sessionId, 'assistant', response);

      res.json({
        message: response,
        relevantChunks: context,
      });
    } catch (error) {
      console.error('Error in chat endpoint:', error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to process chat message'
      });
    }
  }
}
