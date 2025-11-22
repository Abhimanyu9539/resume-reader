export interface AnalysisResult {
  matchScore: number;
  summary: string;
  strengths: string[];
  gaps: string[];
  candidateName: string;
}

export interface DocumentChunk {
  id: string;
  text: string;
  metadata: {
    source: 'resume' | 'job_description';
    section?: 'skills' | 'experience' | 'education';
  };
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  message: string;
  history: ChatMessage[];
  sessionId: string;
}

export interface ChatResponse {
  message: string;
  relevantChunks?: string[];
}

export interface AnalyzeRequest {
  resumeText: string;
  jobDescriptionText: string;
}

export interface AnalyzeResponse {
  result: AnalysisResult;
  sessionId: string;
}

export interface VectorSearchResult {
  id: string;
  score: number;
  text: string;
  metadata: {
    source: 'resume' | 'job_description';
    section?: string;
  };
}
