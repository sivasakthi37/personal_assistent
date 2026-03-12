import { useState, useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import FileUpload from './FileUpload';
import { useOffline } from '../../hooks/useOffline';

export default function ChatWindow({ messages, loading, onSendMessage, onUploadFile, onLogout }) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const isOffline = useOffline();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    onSendMessage(input);
    setInput('');
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <header className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-lg">AI</span>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Personal Assistant</h1>
            {isOffline && (
              <p className="text-xs text-orange-500">Offline Mode</p>
            )}
          </div>
        </div>
        <button
          onClick={onLogout}
          className="px-4 py-2 text-gray-600 hover:text-gray-800 transition"
        >
          Logout
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center mb-4">
              <span className="text-white font-bold text-3xl">AI</span>
            </div>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Welcome to Your AI Assistant
            </h2>
            <p className="text-gray-600 max-w-md">
              I can help you manage tasks, track expenses, take notes, answer questions about documents, and research topics.
            </p>
            <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
              <div className="bg-white p-3 rounded-lg shadow">
                <p className="font-semibold text-indigo-600">Tasks</p>
                <p className="text-gray-600">"Add buy milk"</p>
              </div>
              <div className="bg-white p-3 rounded-lg shadow">
                <p className="font-semibold text-indigo-600">Expenses</p>
                <p className="text-gray-600">"I spent ₹500 on food"</p>
              </div>
              <div className="bg-white p-3 rounded-lg shadow">
                <p className="font-semibold text-indigo-600">Notes</p>
                <p className="text-gray-600">"Save a note about meeting"</p>
              </div>
              <div className="bg-white p-3 rounded-lg shadow">
                <p className="font-semibold text-indigo-600">Research</p>
                <p className="text-gray-600">"What's the latest AI news?"</p>
              </div>
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg, idx) => (
              <MessageBubble key={idx} message={msg} />
            ))}
            {loading && <TypingIndicator />}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      <div className="bg-white border-t border-gray-200 px-6 py-4">
        <div className="flex items-center space-x-3 mb-3">
          <FileUpload onUpload={onUploadFile} />
        </div>
        
        <form onSubmit={handleSubmit} className="flex space-x-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="px-6 py-3 bg-indigo-600 text-white rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
