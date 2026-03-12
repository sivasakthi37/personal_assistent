import { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { useChat } from './hooks/useChat';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import ChatWindow from './components/Chat/ChatWindow';

export default function App() {
  const { user, loading: authLoading, login, register, logout } = useAuth();
  const { messages, loading: chatLoading, sendMessage, uploadFile } = useChat();
  const [showRegister, setShowRegister] = useState(false);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return showRegister ? (
      <Register
        onRegister={register}
        onToggle={() => setShowRegister(false)}
      />
    ) : (
      <Login
        onLogin={login}
        onToggle={() => setShowRegister(true)}
      />
    );
  }

  return (
    <ChatWindow
      messages={messages}
      loading={chatLoading}
      onSendMessage={sendMessage}
      onUploadFile={uploadFile}
      onLogout={logout}
    />
  );
}
