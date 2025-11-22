import React from 'react';
import { AlertCircle, Eye, RefreshCw } from 'lucide-react';

interface DuplicateSessionDialogProps {
  sessionTitle: string;
  createdAt: number;
  onViewExisting: () => void;
  onCreateNew: () => void;
  onCancel: () => void;
}

export const DuplicateSessionDialog: React.FC<DuplicateSessionDialogProps> = ({
  sessionTitle,
  createdAt,
  onViewExisting,
  onCreateNew,
  onCancel,
}) => {
  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  return (
    <div className="fixed inset-0 bg-black/50 dark:bg-black/70 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white dark:bg-dark-card rounded-2xl shadow-2xl max-w-md w-full border border-gray-200 dark:border-dark-border animate-slide-up">
        <div className="p-6">
          <div className="flex items-start gap-4 mb-4">
            <div className="p-3 bg-amber-100 dark:bg-amber-900/30 rounded-xl">
              <AlertCircle className="w-6 h-6 text-amber-600 dark:text-amber-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                Already Analyzed
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                This resume and job description combination has already been analyzed.
              </p>
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-dark-bg rounded-xl p-4 mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                Existing Session
              </span>
            </div>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-1">
              {sessionTitle}
            </h4>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Created: {formatDate(createdAt)}
            </p>
          </div>

          <div className="space-y-3">
            <button
              onClick={onViewExisting}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary-500 hover:bg-primary-600 dark:bg-primary-600 dark:hover:bg-primary-700 text-white rounded-xl font-medium transition-colors"
            >
              <Eye className="w-4 h-4" />
              View Existing Analysis
            </button>

            <button
              onClick={onCreateNew}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gray-100 hover:bg-gray-200 dark:bg-dark-border dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl font-medium transition-colors"
            >
              <RefreshCw className="w-4 h-4" />
              Analyze Again (New Session)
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
