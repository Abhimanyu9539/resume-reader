import React, { useEffect, useState } from 'react';
import { MessageSquare, Trash2, Clock, Minimize2, Maximize2, History } from 'lucide-react';
import { Session, getSessions, deleteSession, getSession } from '../services/api';

interface SessionListProps {
  currentSessionId: string | null;
  onSessionSelect: (sessionId: string) => void;
  onNewSession: () => void;
  isMinimized: boolean;
  onMinimize: () => void;
  onExpand: () => void;
}

export const SessionList: React.FC<SessionListProps> = ({
  currentSessionId,
  onSessionSelect,
  onNewSession,
  isMinimized,
  onMinimize,
  onExpand,
}) => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSessions();
  }, []);

  // Reload sessions when currentSessionId changes (new analysis created)
  useEffect(() => {
    if (currentSessionId) {
      loadSessions();
    }
  }, [currentSessionId]);

  const loadSessions = async () => {
    try {
      setIsLoading(true);
      const data = await getSessions();
      setSessions(data);
    } catch (error) {
      console.error('Error loading sessions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this session?')) {
      try {
        await deleteSession(sessionId);
        setSessions(sessions.filter((s) => s.id !== sessionId));
        if (currentSessionId === sessionId) {
          onNewSession();
        }
      } catch (error) {
        console.error('Error deleting session:', error);
        alert('Failed to delete session');
      }
    }
  };

  const handleSessionClick = async (sessionId: string) => {
    try {
      await onSessionSelect(sessionId);
    } catch (error) {
      console.error('Error loading session:', error);
      alert('Failed to load session');
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  // Minimized view
  if (isMinimized) {
    return (
      <div className="flex flex-col h-full items-center py-4 gap-3">
        <button
          onClick={onExpand}
          className="p-2 hover:bg-gray-100 dark:hover:bg-dark-border rounded-lg transition-colors"
          title="Expand sidebar"
        >
          <Maximize2 className="w-5 h-5 text-gray-700 dark:text-gray-300" />
        </button>

        <button
          onClick={onNewSession}
          className="p-2 bg-primary-500 hover:bg-primary-600 dark:bg-primary-600 dark:hover:bg-primary-700 text-white rounded-lg transition-colors"
          title="New Analysis"
        >
          <MessageSquare className="w-5 h-5" />
        </button>

        <div className="flex-1 overflow-y-auto w-full flex flex-col items-center gap-2 px-1">
          {sessions.map((session) => (
            <button
              key={session.id}
              onClick={() => handleSessionClick(session.id)}
              className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
                currentSessionId === session.id
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 dark:bg-dark-border text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
              }`}
              title={session.title}
            >
              <History className="w-4 h-4" />
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Expanded view
  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-gray-200 dark:border-dark-border">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Session History</h2>
          <button
            onClick={onMinimize}
            className="p-1.5 hover:bg-gray-100 dark:hover:bg-dark-border rounded-lg transition-colors"
            title="Minimize sidebar"
          >
            <Minimize2 className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </button>
        </div>
        <button
          onClick={onNewSession}
          className="w-full px-4 py-2.5 bg-primary-500 hover:bg-primary-600 dark:bg-primary-600 dark:hover:bg-primary-700 text-white rounded-xl font-medium transition-colors flex items-center justify-center gap-2"
        >
          <MessageSquare className="w-4 h-4" />
          New Analysis
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {sessions.length === 0 ? (
          <div className="p-6 text-center">
            <div className="mb-3">
              <MessageSquare className="w-12 h-12 mx-auto text-gray-300 dark:text-gray-600" />
            </div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">
              No sessions yet
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-500">
              Upload a resume and job description to create your first analysis session
            </p>
          </div>
        ) : (
          <div className="p-2">
            {sessions.map((session) => (
              <div
                key={session.id}
                onClick={() => handleSessionClick(session.id)}
                className={`group relative p-3 mb-2 rounded-xl cursor-pointer transition-all ${
                  currentSessionId === session.id
                    ? 'bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800'
                    : 'hover:bg-gray-50 dark:hover:bg-dark-border border border-transparent'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-gray-900 dark:text-white truncate mb-1">
                      {session.title}
                    </h3>
                    <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                      <Clock className="w-3 h-3" />
                      {formatDate(session.created_at)}
                    </div>
                  </div>
                  <button
                    onClick={(e) => handleDelete(session.id, e)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all"
                  >
                    <Trash2 className="w-4 h-4 text-red-500 dark:text-red-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
