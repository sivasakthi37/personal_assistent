import { useState, useRef, useEffect } from 'react';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import FileUpload from './FileUpload';
import VoiceButton from './VoiceButton';
import { useOffline } from '../../hooks/useOffline';
import { useVoice } from '../../hooks/useVoice';

export default function ChatWindow({ messages, loading, onSendMessage, onUploadFile }) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const isOffline = useOffline();
  const { 
    isListening, 
    isSpeaking, 
    transcript, 
    isSupported,
    startListening, 
    stopListening, 
    speak, 
    stopSpeaking 
  } = useVoice();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  useEffect(() => {
    if (transcript && !isListening) {
      setInput(transcript);
    }
  }, [transcript, isListening]);

  useEffect(() => {
    if (messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === 'assistant' && lastMessage.content) {
        speak(lastMessage.content);
      }
    }
  }, [messages]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    stopSpeaking();
    onSendMessage(input);
    setInput('');
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <header className="bg-white shadow-sm px-6 py-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">💬 Chat</h1>
          <p className="text-sm text-gray-600">Ask me anything!</p>
        </div>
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
          <VoiceButton
            isListening={isListening}
            isSpeaking={isSpeaking}
            onStartListening={startListening}
            onStopListening={stopListening}
            onStopSpeaking={stopSpeaking}
            isSupported={isSupported}
          />
          {isListening && (
            <span className="text-sm text-red-600 animate-pulse">
              🎤 Listening...
            </span>
          )}
        </div>
        
        <form onSubmit={handleSubmit} className="flex space-x-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isListening ? "Listening..." : "Type your message or use voice..."}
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
