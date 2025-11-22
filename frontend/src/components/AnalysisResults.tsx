import React from 'react';
import { CheckCircle, XCircle, User } from 'lucide-react';
import { AnalysisResult } from '../types';

interface AnalysisResultsProps {
  result: AnalysisResult;
}

export const AnalysisResults: React.FC<AnalysisResultsProps> = ({ result }) => {
  const getScoreColor = (score: number): string => {
    if (score >= 75) return 'text-green-600 dark:text-green-400';
    if (score >= 50) return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getScoreRingColor = (score: number): string => {
    if (score >= 75) return 'stroke-green-600 dark:stroke-green-500';
    if (score >= 50) return 'stroke-yellow-600 dark:stroke-yellow-500';
    return 'stroke-red-600 dark:stroke-red-500';
  };

  const circumference = 2 * Math.PI * 70;
  const offset = circumference - (result.matchScore / 100) * circumference;

  return (
    <div className="w-full space-y-6">
      <div className="p-6 bg-white dark:bg-dark-card rounded-2xl shadow-lg border border-gray-200 dark:border-dark-border transition-colors duration-200">
        <div className="flex items-center mb-6 pb-4 border-b border-gray-100 dark:border-dark-border">
          <div className="p-3 bg-primary-100 dark:bg-primary-900/30 rounded-xl mr-4">
            <User className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{result.candidateName}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">Candidate Analysis</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="flex flex-col items-center justify-center p-6 bg-gray-50 dark:bg-dark-bg rounded-2xl border border-gray-100 dark:border-dark-border">
            <div className="relative w-40 h-40">
              <svg className="transform -rotate-90 w-40 h-40">
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="transparent"
                  className="text-gray-200 dark:text-gray-700"
                />
                <circle
                  cx="80"
                  cy="80"
                  r="70"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="transparent"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                  className={`${getScoreRingColor(result.matchScore)} transition-all duration-1000`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-4xl font-bold ${getScoreColor(result.matchScore)}`}>
                  {result.matchScore}
                </span>
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wider mt-1">Match</span>
              </div>
            </div>
          </div>

          <div className="md:col-span-2 p-6 bg-gray-50 dark:bg-dark-bg rounded-2xl border border-gray-100 dark:border-dark-border">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Executive Summary</h3>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-sm md:text-base">{result.summary}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-5 bg-green-50 dark:bg-green-900/10 rounded-2xl border border-green-100 dark:border-green-900/20">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-500 mr-2" />
              Key Strengths
            </h3>
            <ul className="space-y-3">
              {result.strengths.map((strength, index) => (
                <li key={index} className="flex items-start">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 mr-3 flex-shrink-0 mt-0.5">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <span className="text-gray-700 dark:text-gray-300 text-sm">{strength}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-5 bg-orange-50 dark:bg-orange-900/10 rounded-2xl border border-orange-100 dark:border-orange-900/20">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center">
              <XCircle className="w-5 h-5 text-orange-600 dark:text-orange-500 mr-2" />
              Identified Gaps
            </h3>
            <ul className="space-y-3">
              {result.gaps.map((gap, index) => (
                <li key={index} className="flex items-start">
                  <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 mr-3 flex-shrink-0 mt-0.5">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </span>
                  <span className="text-gray-700 dark:text-gray-300 text-sm">{gap}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
