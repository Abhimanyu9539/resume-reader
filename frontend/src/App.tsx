import { useState } from 'react';
import { Header } from './components/Header';
import { FileUpload } from './components/FileUpload';
import { AnalysisResults } from './components/AnalysisResults';
import { ChatInterface } from './components/ChatInterface';
import { SessionList } from './components/SessionList';
import { DuplicateSessionDialog } from './components/DuplicateSessionDialog';
import { NewAnalysisDialog } from './components/NewAnalysisDialog';
import { useAppStore } from './store/useAppStore';
import { analyzeResume, sendChatMessage, getSession } from './services/api';
import { Menu, X } from 'lucide-react';

function App() {
  const {
    sessionId,
    analysisResult,
    chatHistory,
    isAnalyzing,
    isChatting,
    setSessionId,
    setAnalysisResult,
    addChatMessage,
    setIsAnalyzing,
    setIsChatting,
    setChatHistory,
    reset,
  } = useAppStore();

  const [sidebarState, setSidebarState] = useState<'closed' | 'minimized' | 'expanded'>('closed');
  const [duplicateSession, setDuplicateSession] = useState<any>(null);
  const [pendingFiles, setPendingFiles] = useState<{ resume: File; jobDescription: File } | null>(null);
  const [showNewAnalysisDialog, setShowNewAnalysisDialog] = useState(false);

  const handleFilesSelected = async (resume: File, jobDescription: File, forceNew = false) => {
    try {
      setIsAnalyzing(true);
      const response = await analyzeResume(resume, jobDescription);

      // Check if we got an existing session
      if (response.existingSession && !forceNew) {
        setDuplicateSession(response.existingSession);
        setPendingFiles({ resume, jobDescription });
        setIsAnalyzing(false);
        return;
      }

      if (response.sessionId && response.result) {
        setSessionId(response.sessionId);
        setAnalysisResult(response.result);
      }
    } catch (error) {
      console.error('Error analyzing resume:', error);
      alert('Failed to analyze resume. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleViewExisting = async () => {
    if (duplicateSession) {
      await handleSessionSelect(duplicateSession.sessionId);
      setDuplicateSession(null);
      setPendingFiles(null);
    }
  };

  const handleCreateNew = async () => {
    if (pendingFiles) {
      // Force create a new session by adding a query parameter or special handling
      // For now, we'll just proceed - backend will create a new session
      setDuplicateSession(null);
      const { resume, jobDescription } = pendingFiles;
      setPendingFiles(null);

      // Call analyzeResume with forceNew=true
      await handleFilesSelected(resume, jobDescription, true);
    }
  };

  const handleCancelDuplicate = () => {
    setDuplicateSession(null);
    setPendingFiles(null);
  };

  const handleSendMessage = async (message: string) => {
    if (!sessionId) return;

    addChatMessage({ role: 'user', content: message });

    try {
      setIsChatting(true);
      const response = await sendChatMessage(message, sessionId, chatHistory);
      addChatMessage({ role: 'assistant', content: response.message });
    } catch (error) {
      console.error('Error sending chat message:', error);
      addChatMessage({
        role: 'assistant',
        content: 'Sorry, I encountered an error processing your question. Please try again.',
      });
    } finally {
      setIsChatting(false);
    }
  };

  const handleReset = () => {
    setShowNewAnalysisDialog(true);
  };

  const handleSessionSelect = async (selectedSessionId: string) => {
    try {
      const session = await getSession(selectedSessionId);
      setSessionId(session.id);

      // Find the analysis result from the messages
      const systemMessage = session.messages.find(msg => msg.role === 'system');
      if (systemMessage) {
        try {
          const analysisData = JSON.parse(systemMessage.content);
          setAnalysisResult(analysisData);
        } catch (error) {
          console.error('Error parsing analysis result:', error);
        }
      }

      // Restore chat history (excluding system messages)
      const chatMessages = session.messages.filter(msg => msg.role !== 'system');
      setChatHistory(chatMessages);

      setSidebarState('minimized');
    } catch (error) {
      console.error('Error loading session:', error);
      alert('Failed to load session');
    }
  };

  const handleNewSession = () => {
    // Only show dialog if there's an active session
    if (analysisResult || sessionId) {
      setShowNewAnalysisDialog(true);
    } else {
      // If no active session, just close sidebar
      setSidebarState('closed');
    }
  };

  const handleConfirmNewAnalysis = () => {
    reset();
    setSidebarState('closed');
    setShowNewAnalysisDialog(false);
  };

  const handleCancelNewAnalysis = () => {
    setShowNewAnalysisDialog(false);
  };

  const toggleSidebar = () => {
    setSidebarState(prev => {
      if (prev === 'closed') return 'expanded';
      if (prev === 'expanded') return 'closed';
      return 'expanded'; // from minimized to expanded
    });
  };

  const handleMinimize = () => {
    setSidebarState('minimized');
  };

  return (
    <div className="h-screen bg-gray-50 dark:bg-dark-bg transition-colors duration-200 flex flex-col overflow-hidden">
      <Header onReset={handleReset} showReset={!!analysisResult} />

      {/* Session History Button - Always available */}
      <button
        onClick={toggleSidebar}
        className="fixed top-24 left-4 z-40 p-3 bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-xl shadow-lg hover:shadow-xl transition-all"
        title="Session History"
      >
        {sidebarState === 'expanded' ? <X className="w-5 h-5 text-gray-700 dark:text-gray-300" /> : <Menu className="w-5 h-5 text-gray-700 dark:text-gray-300" />}
      </button>

      {/* Session Sidebar */}
      {sidebarState !== 'closed' && (
        <>
          {/* Overlay - only for expanded state on mobile */}
          {sidebarState === 'expanded' && (
            <div
              className="fixed inset-0 bg-black/20 dark:bg-black/40 z-40 lg:hidden"
              onClick={() => setSidebarState('minimized')}
            />
          )}

          {/* Sidebar */}
          <div className={`fixed top-20 left-0 bottom-0 bg-white dark:bg-dark-card border-r border-gray-200 dark:border-dark-border shadow-xl z-50 transition-all duration-300 ${sidebarState === 'expanded' ? 'w-80' : 'w-16'
            }`}>
            <SessionList
              currentSessionId={sessionId}
              onSessionSelect={handleSessionSelect}
              onNewSession={handleNewSession}
              isMinimized={sidebarState === 'minimized'}
              onMinimize={handleMinimize}
              onExpand={() => setSidebarState('expanded')}
            />
          </div>
        </>
      )}

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 overflow-y-auto">
        {!analysisResult ? (
          <div className="max-w-4xl mx-auto mt-10">
            <div className="text-center mb-12 animate-fade-in">
              <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-4 tracking-tight">
                AI-Powered Resume Screening
              </h2>
              <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                Upload a resume and job description to get instant AI analysis, match scoring, and chat with your documents.
              </p>
            </div>
            <FileUpload onFilesSelected={handleFilesSelected} isLoading={isAnalyzing} />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:grid-rows-1 items-start">
            <div className="animate-slide-up">
              <AnalysisResults result={analysisResult} />
            </div>
            <div className="animate-slide-up" style={{ animationDelay: '100ms' }}>
              <div className="h-[calc(100vh-12rem)] min-h-[600px] max-h-[900px] bg-white dark:bg-dark-card rounded-2xl shadow-xl border border-gray-200 dark:border-dark-border flex flex-col sticky top-8">
                <ChatInterface
                  messages={chatHistory}
                  onSendMessage={handleSendMessage}
                  isLoading={isChatting}
                  disabled={!sessionId}
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Duplicate Session Dialog */}
      {duplicateSession && (
        <DuplicateSessionDialog
          sessionTitle={duplicateSession.title}
          createdAt={duplicateSession.createdAt}
          onViewExisting={handleViewExisting}
          onCreateNew={handleCreateNew}
          onCancel={handleCancelDuplicate}
        />
      )}

      {/* New Analysis Dialog */}
      {showNewAnalysisDialog && (
        <NewAnalysisDialog
          onConfirm={handleConfirmNewAnalysis}
          onCancel={handleCancelNewAnalysis}
        />
      )}
    </div>
  );
}

export default App;
