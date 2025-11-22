export interface AnalysisResult {
  matchScore: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  candidateName: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AnalyzeResponse {
  result?: AnalysisResult;
  sessionId?: string;
  existingSession?: {
    sessionId: string;
    title: string;
    createdAt: number;
    result: AnalysisResult;
  };
  message?: string;
}

export interface ChatResponse {
  message: string;
  relevantChunks?: string[];
}
