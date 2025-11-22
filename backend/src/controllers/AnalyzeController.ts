import { Request, Response } from 'express';
import { OpenAIService } from '../services/OpenAIService';
import { VectorStoreService } from '../services/VectorStoreService';
import { FileParserService } from '../services/FileParserService';
import { v4 as uuidv4 } from 'uuid';
import { SessionService } from '../services/SessionService';
import crypto from 'crypto';

export class AnalyzeController {
  constructor(
    private openAIService: OpenAIService,
    private vectorStoreService: VectorStoreService,
    private fileParserService: FileParserService,
    private sessionService: SessionService
  ) { }

  async analyze(req: Request, res: Response): Promise<void> {
    try {
      if (!req.files || typeof req.files !== 'object') {
        res.status(400).json({ error: 'No files uploaded' });
        return;
      }

      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      const resumeFile = files['resume']?.[0];
      const jobDescFile = files['jobDescription']?.[0];

      if (!resumeFile || !jobDescFile) {
        res.status(400).json({ error: 'Both resume and job description files are required' });
        return;
      }

      const resumeText = await this.fileParserService.parseFile(
        resumeFile.buffer,
        resumeFile.originalname
      );
      const jobDescriptionText = await this.fileParserService.parseFile(
        jobDescFile.buffer,
        jobDescFile.originalname
      );

      if (!resumeText.trim() || !jobDescriptionText.trim()) {
        res.status(400).json({ error: 'Could not extract text from uploaded files' });
        return;
      }

      // Generate hashes for duplicate detection
      const resumeHash = crypto.createHash('sha256').update(resumeText).digest('hex');
      const jdHash = crypto.createHash('sha256').update(jobDescriptionText).digest('hex');

      // Check if we've already analyzed this combination
      const existingSession = await this.sessionService.findSessionByHashes(resumeHash, jdHash);

      if (existingSession) {
        // Return existing session info
        const messages = await this.sessionService.getMessages(existingSession.id);
        const systemMessage = messages.find(msg => msg.role === 'system');

        let analysisResult = null;
        if (systemMessage) {
          try {
            analysisResult = JSON.parse(systemMessage.content);
          } catch (error) {
            console.error('Error parsing existing analysis:', error);
          }
        }

        res.json({
          existingSession: {
            sessionId: existingSession.id,
            title: existingSession.title,
            createdAt: existingSession.created_at,
            result: analysisResult
          },
          message: 'This resume and job description combination has already been analyzed'
        });
        return;
      }

      const sessionId = uuidv4();

      const [analysisResult] = await Promise.all([
        this.openAIService.analyzeResumeMatch(resumeText, jobDescriptionText),
        (async () => {
          const resumeChunks = await this.fileParserService.chunkText(resumeText, 'resume');
          const jobDescChunks = await this.fileParserService.chunkText(jobDescriptionText, 'job_description');
          const allChunks = [...resumeChunks, ...jobDescChunks];
          await this.vectorStoreService.upsertChunks(allChunks, sessionId);
        })(),
      ]);

      // Create session with candidate name in title
      const sessionTitle = analysisResult.candidateName !== 'Unknown Candidate'
        ? `${analysisResult.candidateName} - ${new Date().toLocaleDateString()}`
        : `Resume Analysis - ${new Date().toLocaleDateString()}`;

      await this.sessionService.createSession(sessionId, sessionTitle, resumeHash, jdHash);

      // Save analysis result as a system message so it can be restored later
      await this.sessionService.addMessage(
        sessionId,
        'system',
        JSON.stringify(analysisResult)
      );

      res.json({
        result: analysisResult,
        sessionId,
      });
    } catch (error) {
      console.error('Error in analyze endpoint:', error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to analyze resume'
      });
    }
  }
}
