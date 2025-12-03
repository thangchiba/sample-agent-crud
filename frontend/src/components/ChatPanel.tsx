import { useState, useRef, useEffect } from 'react';
import type { ChatMessage, AgentCommand, ChatResponse } from '../types/chat';
import { chatApi } from '../services/api';

type Props = {
  onCommandExecuted: () => void;
  isOpen: boolean;
  onClose: () => void;
};

type DisplayMessage = {
  role: 'user' | 'assistant' | 'system';
  content: string;
  command?: AgentCommand | null;
  mode?: string;
};

export function ChatPanel({ onCommandExecuted, isOpen, onClose }: Props) {
  const [messages, setMessages] = useState<DisplayMessage[]>([
    {
      role: 'assistant',
      content: 'Hello! I\'m your Product Management Assistant. I can help you create, update, or delete products using natural language. Try saying things like:\n\n- "Create a new product called iPhone 15 with price 999 and stock 50"\n- "Update product ID 1 to have stock 100"\n- "Delete product with ID 5"',
    },
  ]);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [pendingCommand, setPendingCommand] = useState<AgentCommand | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response: ChatResponse = await chatApi.sendMessage(userMessage, chatHistory);

      // Update chat history
      setChatHistory((prev) => [
        ...prev,
        { role: 'user', content: userMessage },
        { role: 'assistant', content: response.reply },
      ]);

      // Add assistant response to display
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: response.reply,
          command: response.command,
          mode: response.mode,
        },
      ]);

      // Handle different modes
      if (response.mode === 'AUTO_EXECUTE' && response.command) {
        await executeCommand(response.command);
      } else if (response.mode === 'NEED_CONFIRM' && response.command) {
        setPendingCommand(response.command);
      }
    } catch (error) {
      console.error('Chat error:', error);
      setMessages((prev) => [
        ...prev,
        {
          role: 'system',
          content: 'Sorry, there was an error processing your request. Please make sure the backend is running and the OpenAI API key is configured.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const executeCommand = async (command: AgentCommand) => {
    setIsLoading(true);
    try {
      const result = await chatApi.executeCommand(command, true);
      setMessages((prev) => [
        ...prev,
        {
          role: 'system',
          content: result.success
            ? `Command executed successfully: ${result.message}`
            : `Command failed: ${result.message}`,
        },
      ]);
      if (result.success) {
        onCommandExecuted();
      }
    } catch (error: unknown) {
      console.error('Execute error:', error);
      let errorMessage = 'Failed to execute command. Please try again.';
      if (error && typeof error === 'object' && 'response' in error) {
        const axiosError = error as { response?: { data?: { detail?: string } } };
        if (axiosError.response?.data?.detail) {
          errorMessage = `Error: ${axiosError.response.data.detail}`;
        }
      }
      setMessages((prev) => [
        ...prev,
        { role: 'system', content: errorMessage },
      ]);
    } finally {
      setIsLoading(false);
      setPendingCommand(null);
    }
  };

  const handleConfirm = () => {
    if (pendingCommand) {
      executeCommand(pendingCommand);
    }
  };

  const handleCancel = () => {
    setPendingCommand(null);
    setMessages((prev) => [
      ...prev,
      { role: 'system', content: 'Operation cancelled.' },
    ]);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed right-4 bottom-4 w-96 h-[600px] bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden z-50">
      {/* Header */}
      <div className="px-4 py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white flex justify-between items-center">
        <div className="flex items-center gap-2">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
          <span className="font-semibold">Product Assistant</span>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-white/20 rounded-lg transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                msg.role === 'user'
                  ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white'
                  : msg.role === 'system'
                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
              {msg.mode && msg.mode !== 'NO_ACTION' && (
                <div className="mt-2 pt-2 border-t border-gray-200/50">
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${
                      msg.mode === 'AUTO_EXECUTE'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {msg.mode === 'AUTO_EXECUTE' ? 'Auto-executing...' : 'Needs confirmation'}
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-2xl px-4 py-2">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Confirmation Dialog */}
      {pendingCommand && (
        <div className="px-4 py-3 bg-amber-50 border-t border-amber-200">
          <p className="text-sm text-amber-800 mb-2">
            <strong>Confirm action:</strong> {pendingCommand.action} - {pendingCommand.reason}
          </p>
          <div className="flex gap-2">
            <button
              onClick={handleConfirm}
              className="flex-1 px-3 py-2 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600 transition-colors"
            >
              Confirm
            </button>
            <button
              onClick={handleCancel}
              className="flex-1 px-3 py-2 bg-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-400 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type a message..."
            className="flex-1 px-4 py-2 border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            rows={1}
            disabled={isLoading}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white rounded-xl font-medium hover:from-indigo-600 hover:to-purple-600 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
