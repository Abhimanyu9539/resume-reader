import axios from 'axios';
import { AnalyzeResponse, ChatResponse, ChatMessage } from '../types';

export interface Session {
  id: string;
  title: string;
  created_at: number;
}

export interface SessionWithMessages extends Session {
  messages: ChatMessage[];
}

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const analyzeResume = async (
  resumeFile: File,
  jobDescriptionFile: File
): Promise<AnalyzeResponse> => {
  const formData = new FormData();
  formData.append('resume', resumeFile);
  formData.append('jobDescription', jobDescriptionFile);

  const response = await api.post<AnalyzeResponse>('/analyze', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

export const sendChatMessage = async (
  message: string,
  sessionId: string,
  history: ChatMessage[]
): Promise<ChatResponse> => {
  const response = await api.post<ChatResponse>('/chat', {
    message,
    sessionId,
    history,
  });

  return response.data;
};

export const getSessions = async (): Promise<Session[]> => {
  const response = await api.get<Session[]>('/sessions');
  return response.data;
};

export const getSession = async (sessionId: string): Promise<SessionWithMessages> => {
  const response = await api.get<SessionWithMessages>(`/sessions/${sessionId}`);
  return response.data;
};

export const deleteSession = async (sessionId: string): Promise<void> => {
  await api.delete(`/sessions/${sessionId}`);
};
