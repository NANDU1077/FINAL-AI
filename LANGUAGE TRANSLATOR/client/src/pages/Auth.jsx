import { useState } from 'react';
import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const Auth = () => {
  const [identifier, setIdentifier] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { setUser } = useStore();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!identifier) {
      setError('Please enter an email or phone number');
      return;
    }

    setIsLoading(true);
    try {
      const { data } = await api.post('/auth/login', { identifier });
      localStorage.setItem('token', data.token);
      setUser({ name: data.name, email: data.email, phone: data.phone });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to login');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center h-full p-4">
      <div className="glass-panel p-8 rounded-3xl w-full max-w-md shadow-lg">
        <h2 className="text-3xl font-bold mb-2 text-center text-primary">
          Welcome to TravelLingo
        </h2>
        <p className="text-center text-gray-500 mb-6">
          Login with Email or Mobile Number
        </p>
        
        {error && <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-xl text-sm">{error}</div>}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Email or Mobile Number</label>
            <input 
              type="text" 
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-gray-100 dark:bg-white/5 border border-transparent focus:border-primary focus:bg-white dark:focus:bg-white/10 outline-none transition-all dark:text-white"
              placeholder="you@example.com or +1234567890"
            />
          </div>
          
          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full py-3 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {isLoading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Auth;
