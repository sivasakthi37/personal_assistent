import { useState, useEffect } from 'react';
import client from '../api/client';
import { saveMessage, getMessages } from '../utils/indexedDB';

export function useChat() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    try {
      const response = await client.get('/chat/history?limit=50');
      setMessages(response.data.messages);
    } catch (error) {
      console.error('Failed to load history:', error);
      const offlineMessages = await getMessages();
      setMessages(offlineMessages);
    }
  };

  const sendMessage = async (content) => {
    const userMessage = { role: 'user', content, created_at: new Date().toISOString() };
    setMessages(prev => [...prev, userMessage]);
    setLoading(true);

    try {
      const response = await client.post('/chat', { message: content });
      const assistantMessage = {
        role: 'assistant',
        content: response.data.response,
        created_at: new Date().toISOString()
      };
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Failed to send message:', error);
      await saveMessage(userMessage);
      
      const errorMessage = {
        role: 'assistant',
        content: 'Sorry, I\'m offline right now. Your message has been saved and will be sent when you\'re back online.',
        created_at: new Date().toISOString()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const uploadFile = async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await client.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      return response.data.message;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Upload failed');
    }
  };

  return { messages, loading, sendMessage, uploadFile };
}
