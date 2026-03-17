import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useAuth } from './hooks/useAuth';
import { useChat } from './hooks/useChat';
import Login from './components/Auth/Login';
import Register from './components/Auth/Register';
import ChatWindow from './components/Chat/ChatWindow';
import Sidebar from './components/Layout/Sidebar';
import Tasks from './pages/Tasks';
import Expenses from './pages/Expenses';
import Notes from './pages/Notes';
import Documents from './pages/Documents';
import Research from './pages/Research';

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
    <Router>
      <div className="flex h-screen bg-gray-50">
        <Sidebar onLogout={logout} />
        <div className="flex-1 overflow-auto">
          <Routes>
            <Route
              path="/"
              element={
                <ChatWindow
                  messages={messages}
                  loading={chatLoading}
                  onSendMessage={sendMessage}
                  onUploadFile={uploadFile}
                  onLogout={logout}
                />
              }
            />
            <Route path="/tasks" element={<Tasks />} />
            <Route path="/expenses" element={<Expenses />} />
            <Route path="/notes" element={<Notes />} />
            <Route path="/documents" element={<Documents />} />
            <Route path="/research" element={<Research />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}
