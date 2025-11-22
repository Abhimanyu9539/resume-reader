import React from 'react';
import { AlertCircle, FileText, X } from 'lucide-react';

interface NewAnalysisDialogProps {
  onConfirm: () => void;
  onCancel: () => void;
}

export const NewAnalysisDialog: React.FC<NewAnalysisDialogProps> = ({
  onConfirm,
  onCancel,
}) => {
  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white dark:bg-dark-card rounded-2xl shadow-2xl max-w-md w-full border border-gray-200 dark:border-dark-border animate-slide-up">
        <div className="p-6">
          <div className="flex items-start gap-4 mb-4">
            <div className="p-3 bg-primary-100 dark:bg-primary-900/30 rounded-xl">
              <FileText className="w-6 h-6 text-primary-600 dark:text-primary-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                Start New Analysis?
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                This will clear the current analysis and chat history. You can always access previous sessions from the session history.
              </p>
            </div>
            <button
              onClick={onCancel}
              className="p-1 hover:bg-gray-100 dark:hover:bg-dark-border rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500 dark:text-gray-400" />
            </button>
          </div>

          <div className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 mb-6 border border-amber-200 dark:border-amber-800">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-amber-900 dark:text-amber-100 mb-1">
                  Current session will be saved
                </p>
                <p className="text-xs text-amber-700 dark:text-amber-300">
                  Your current analysis and chat history are automatically saved and can be accessed from the session history sidebar.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              onClick={onConfirm}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary-500 hover:bg-primary-600 dark:bg-primary-600 dark:hover:bg-primary-700 text-white rounded-xl font-medium transition-colors"
            >
              <FileText className="w-4 h-4" />
              Start New Analysis
            </button>

            <button
              onClick={onCancel}
              className="w-full px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
