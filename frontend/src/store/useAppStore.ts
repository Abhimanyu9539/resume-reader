import { create } from 'zustand';
import { AnalysisResult, ChatMessage } from '../types';

interface AppState {
  sessionId: string | null;
  analysisResult: AnalysisResult | null;
  chatHistory: ChatMessage[];
  isAnalyzing: boolean;
  isChatting: boolean;

  setSessionId: (sessionId: string) => void;
  setAnalysisResult: (result: AnalysisResult) => void;
  addChatMessage: (message: ChatMessage) => void;
  setChatHistory: (history: ChatMessage[]) => void;
  setIsAnalyzing: (value: boolean) => void;
  setIsChatting: (value: boolean) => void;
  reset: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  sessionId: null,
  analysisResult: null,
  chatHistory: [],
  isAnalyzing: false,
  isChatting: false,

  setSessionId: (sessionId) => set({ sessionId }),
  setAnalysisResult: (result) => set({ analysisResult: result }),
  addChatMessage: (message) =>
    set((state) => ({ chatHistory: [...state.chatHistory, message] })),
  setChatHistory: (history) => set({ chatHistory: history }),
  setIsAnalyzing: (value) => set({ isAnalyzing: value }),
  setIsChatting: (value) => set({ isChatting: value }),
  reset: () =>
    set({
      sessionId: null,
      analysisResult: null,
      chatHistory: [],
      isAnalyzing: false,
      isChatting: false,
    }),
}));
