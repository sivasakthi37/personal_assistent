import { useState, useEffect } from 'react';
import { Search, ExternalLink } from 'lucide-react';
import api from '../utils/api';

export default function Research() {
  const [research, setResearch] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchResearch();
  }, []);

  const fetchResearch = async () => {
    try {
      const response = await api.get('/data/research');
      setResearch(response.data.research);
    } catch (error) {
      console.error('Failed to fetch research:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-2">
          <Search className="w-8 h-8 text-pink-600" />
          <h1 className="text-3xl font-bold text-gray-800">Research History</h1>
        </div>
        <p className="text-gray-600">Your past research queries and web searches</p>
      </div>

      {research.length === 0 ? (
        <div className="text-center py-12">
          <Search className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No research history yet. Ask research questions in the chat!</p>
          <div className="mt-6 p-4 bg-pink-50 border border-pink-200 rounded-lg max-w-md mx-auto">
            <p className="text-sm text-pink-800">
              <strong>Try asking:</strong><br />
              "What's the latest AI news?"<br />
              "Research best laptops under ₹50000"
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {research.map((item) => (
            <div
              key={item.id}
              className="p-6 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
            >
              <div className="flex items-start space-x-3">
                <Search className="w-5 h-5 text-pink-600 flex-shrink-0 mt-1" />
                <div className="flex-1">
                  <p className="text-gray-800 font-medium">{item.query}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    {new Date(item.created_at).toLocaleString()}
                  </p>
                </div>
                <a
                  href={`/?q=${encodeURIComponent(item.query)}`}
                  className="text-pink-600 hover:text-pink-700 transition-colors flex-shrink-0"
                  title="Ask again in chat"
                >
                  <ExternalLink className="w-5 h-5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-8 p-6 bg-pink-50 border border-pink-200 rounded-lg">
        <h3 className="font-semibold text-pink-900 mb-2">🔍 About Research</h3>
        <p className="text-sm text-pink-800">
          The AI assistant can search the web for current information using Brave Search API. 
          Research queries are automatically detected and processed to give you up-to-date answers.
        </p>
      </div>
    </div>
  );
}
