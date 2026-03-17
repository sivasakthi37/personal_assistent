import { Link, useLocation } from 'react-router-dom';
import { 
  MessageSquare, 
  CheckSquare, 
  DollarSign, 
  FileText, 
  BookOpen, 
  Search,
  LogOut 
} from 'lucide-react';

export default function Sidebar({ onLogout }) {
  const location = useLocation();
  
  const menuItems = [
    { path: '/', icon: MessageSquare, label: 'Chat', color: 'text-blue-600' },
    { path: '/tasks', icon: CheckSquare, label: 'Tasks', color: 'text-green-600' },
    { path: '/expenses', icon: DollarSign, label: 'Expenses', color: 'text-purple-600' },
    { path: '/notes', icon: FileText, label: 'Notes', color: 'text-yellow-600' },
    { path: '/documents', icon: BookOpen, label: 'Documents', color: 'text-indigo-600' },
    { path: '/research', icon: Search, label: 'Research', color: 'text-pink-600' },
  ];
  
  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col h-screen">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-gray-800">🧠 AI Assistant</h1>
      </div>
      
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-indigo-50 text-indigo-600 font-medium'
                  : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? item.color : 'text-gray-500'}`} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-gray-200">
        <button
          onClick={onLogout}
          className="flex items-center space-x-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 w-full transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
