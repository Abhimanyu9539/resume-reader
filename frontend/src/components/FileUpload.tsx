import React, { useState, useRef } from 'react';
import { Upload, File, X } from 'lucide-react';

interface FileUploadProps {
  onFilesSelected: (resume: File, jobDescription: File) => void;
  isLoading: boolean;
}

export const FileUpload: React.FC<FileUploadProps> = ({ onFilesSelected, isLoading }) => {
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [jobDescFile, setJobDescFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);

  const resumeInputRef = useRef<HTMLInputElement>(null);
  const jobDescInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent, type: 'resume' | 'jobDesc') => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (type === 'resume') {
        setResumeFile(file);
      } else {
        setJobDescFile(file);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'resume' | 'jobDesc') => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (type === 'resume') {
        setResumeFile(file);
      } else {
        setJobDescFile(file);
      }
    }
  };

  const handleSubmit = () => {
    if (resumeFile && jobDescFile) {
      onFilesSelected(resumeFile, jobDescFile);
    }
  };

  const removeFile = (type: 'resume' | 'jobDesc') => {
    if (type === 'resume') {
      setResumeFile(null);
      if (resumeInputRef.current) resumeInputRef.current.value = '';
    } else {
      setJobDescFile(null);
      if (jobDescInputRef.current) jobDescInputRef.current.value = '';
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-8 bg-white dark:bg-dark-card rounded-3xl shadow-2xl border border-gray-200 dark:border-dark-border transition-all duration-300">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center">
          <div className="p-2 bg-primary-100 dark:bg-primary-900/30 rounded-lg mr-3">
            <Upload className="w-6 h-6 text-primary-600 dark:text-primary-400" />
          </div>
          Upload Documents
        </h2>
        <span className="text-sm text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-dark-bg px-3 py-1 rounded-full">
          PDF or TXT supported
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <div className="group">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 ml-1">
            Resume
          </label>
          <div
            className={`relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 ${dragActive
              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 scale-[1.02]'
              : 'border-gray-300 dark:border-gray-700 hover:border-primary-400 dark:hover:border-primary-500 hover:bg-gray-50 dark:hover:bg-dark-bg/50 bg-gray-50 dark:bg-dark-bg'
              }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={(e) => handleDrop(e, 'resume')}
            onClick={() => resumeInputRef.current?.click()}
          >
            <input
              ref={resumeInputRef}
              type="file"
              accept=".pdf,.txt"
              onChange={(e) => handleFileChange(e, 'resume')}
              className="hidden"
            />
            {resumeFile ? (
              <div className="flex flex-col items-center animate-fade-in">
                <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mb-3 text-primary-600 dark:text-primary-400">
                  <File className="w-8 h-8" />
                </div>
                <span className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-full px-4 mb-2">
                  {resumeFile.name}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile('resume');
                  }}
                  className="text-xs text-red-500 hover:text-red-600 dark:text-red-400 font-medium flex items-center py-1 px-3 bg-red-50 dark:bg-red-900/20 rounded-full hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                >
                  <X className="w-3 h-3 mr-1" /> Remove
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 bg-gray-200 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200">
                  <Upload className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">Click to upload resume</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">or drag and drop here</p>
              </div>
            )}
          </div>
        </div>

        <div className="group">
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 ml-1">
            Job Description
          </label>
          <div
            className={`relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-200 ${dragActive
              ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20 scale-[1.02]'
              : 'border-gray-300 dark:border-gray-700 hover:border-primary-400 dark:hover:border-primary-500 hover:bg-gray-50 dark:hover:bg-dark-bg/50 bg-gray-50 dark:bg-dark-bg'
              }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={(e) => handleDrop(e, 'jobDesc')}
            onClick={() => jobDescInputRef.current?.click()}
          >
            <input
              ref={jobDescInputRef}
              type="file"
              accept=".pdf,.txt"
              onChange={(e) => handleFileChange(e, 'jobDesc')}
              className="hidden"
            />
            {jobDescFile ? (
              <div className="flex flex-col items-center animate-fade-in">
                <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900/30 rounded-2xl flex items-center justify-center mb-3 text-primary-600 dark:text-primary-400">
                  <File className="w-8 h-8" />
                </div>
                <span className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-full px-4 mb-2">
                  {jobDescFile.name}
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile('jobDesc');
                  }}
                  className="text-xs text-red-500 hover:text-red-600 dark:text-red-400 font-medium flex items-center py-1 px-3 bg-red-50 dark:bg-red-900/20 rounded-full hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                >
                  <X className="w-3 h-3 mr-1" /> Remove
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center">
                <div className="w-16 h-16 bg-gray-200 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-200">
                  <Upload className="w-8 h-8 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">Click to upload JD</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">or drag and drop here</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <button
        onClick={handleSubmit}
        disabled={!resumeFile || !jobDescFile || isLoading}
        className="w-full bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 text-white py-4 rounded-xl font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-primary-500/30 disabled:shadow-none transform hover:-translate-y-0.5 active:translate-y-0"
      >
        {isLoading ? (
          <span className="flex items-center justify-center">
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Analyzing Documents...
          </span>
        ) : (
          'Analyze Match'
        )}
      </button>
    </div>
  );
};
