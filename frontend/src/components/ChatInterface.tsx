import React, { useState, useRef, useEffect } from 'react';
import { Send, Loader2, MessageCircle } from 'lucide-react';
import { ChatMessage } from '../types';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  isLoading: boolean;
  disabled: boolean;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  messages,
  onSendMessage,
  isLoading,
  disabled,
}) => {
  const [input, setInput] = useState('');
  const messagesContainerRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (messagesContainerRef.current) {
      const { scrollHeight, clientHeight } = messagesContainerRef.current;
      messagesContainerRef.current.scrollTo({
        top: scrollHeight - clientHeight,
        behavior: 'smooth',
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading && !disabled) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  return (
    <div className="flex flex-col h-full bg-white dark:bg-dark-card">
      <div className="p-4 border-b border-gray-200 dark:border-dark-border bg-primary-600 dark:bg-primary-700">
        <h2 className="text-xl font-bold text-white flex items-center">
          <MessageCircle className="w-6 h-6 mr-2" />
          Ask Questions
        </h2>
      </div>

      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-gray-50 dark:bg-dark-bg/50 min-h-0"
      >
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 dark:text-gray-400 mt-8">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-dark-card rounded-full flex items-center justify-center">
              <MessageCircle className="w-8 h-8 text-primary-500" />
            </div>
            <p className="text-lg font-medium text-gray-900 dark:text-white">Start a conversation!</p>
            <p className="text-sm mt-2">Ask questions about the candidate's skills, experience, or qualifications.</p>
          </div>
        ) : (
          messages.map((message, index) => (
            <div
              key={index}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-sm ${message.role === 'user'
                  ? 'bg-primary-600 text-white rounded-br-none'
                  : 'bg-white dark:bg-dark-card text-gray-800 dark:text-gray-100 border border-gray-200 dark:border-dark-border rounded-bl-none'
                  }`}
              >
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{message.content}</p>
              </div>
            </div>
          ))
        )}

        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-white dark:bg-dark-card border border-gray-200 dark:border-dark-border rounded-2xl rounded-bl-none px-4 py-3 flex items-center shadow-sm">
              <Loader2 className="w-4 h-4 animate-spin mr-2 text-primary-500" />
              <span className="text-sm text-gray-600 dark:text-gray-300">Thinking...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t border-gray-200 dark:border-dark-border bg-white dark:bg-dark-card">
        <div className="flex space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={disabled ? 'Upload files to start chatting...' : 'Type your question...'}
            disabled={disabled || isLoading}
            className="flex-1 px-4 py-3 bg-gray-50 dark:bg-dark-bg border border-gray-200 dark:border-dark-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 dark:focus:ring-primary-400 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading || disabled}
            className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center min-w-[50px] shadow-md hover:shadow-lg active:scale-95 transform duration-100"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
};
