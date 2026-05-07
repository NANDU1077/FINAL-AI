import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import api from '../utils/api';
import { Clock, Trash2, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';

const History = () => {
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useStore();

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user) {
        setIsLoading(false);
        return;
      }
      try {
        const { data } = await api.get('/translate/history');
        setHistory(data);
      } catch (error) {
        console.error('Failed to fetch history', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchHistory();
  }, [user]);

  if (!user) {
    return (
      <div className="p-4 md:p-8 max-w-4xl mx-auto h-full flex flex-col items-center justify-center">
        <div className="glass-panel p-8 rounded-3xl text-center max-w-md w-full">
          <Clock className="w-16 h-16 text-primary mx-auto mb-4 opacity-50" />
          <h2 className="text-2xl font-bold mb-2">Sign in to view History</h2>
          <p className="text-gray-500 dark:text-gray-400 mb-6">Your translation history is saved securely to your account.</p>
          <Link to="/auth" className="px-6 py-3 bg-primary text-white rounded-xl font-medium hover:bg-primary/90 transition-all inline-block">
            Go to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Translation History</h1>
        <span className="text-sm font-medium px-3 py-1 bg-primary/10 text-primary rounded-full">
          {history.length} items
        </span>
      </div>

      <div className="flex-1 glass-panel rounded-3xl p-2 md:p-6 overflow-y-auto custom-scrollbar">
        {isLoading ? (
          <div className="flex justify-center mt-10">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : history.length === 0 ? (
          <div className="text-center mt-10">
            <Globe className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No translation history yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((item) => (
              <div key={item._id} className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 transition-colors group">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    <span>{item.sourceLanguage}</span>
                    <span className="text-primary">→</span>
                    <span>{item.targetLanguage}</span>
                  </div>
                  <span className="text-xs text-gray-400">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <p className="text-gray-800 dark:text-gray-200">{item.sourceText}</p>
                  <p className="text-primary font-medium">{item.translatedText}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
