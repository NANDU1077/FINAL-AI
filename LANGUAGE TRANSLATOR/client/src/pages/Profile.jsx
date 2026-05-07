import { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import api from '../utils/api';
import { User, Mail, Phone, Save } from 'lucide-react';

const Profile = () => {
  const { user, setUser } = useStore();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    // Fetch latest user details on mount
    const fetchProfile = async () => {
      try {
        const { data } = await api.get('/auth/me');
        setUser({ name: data.name, email: data.email, phone: data.phone });
        setName(data.name || '');
        setEmail(data.email || '');
        setPhone(data.phone || '');
      } catch (err) {
        console.error("Failed to fetch profile", err);
      }
    };
    fetchProfile();
  }, [setUser]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ text: '', type: '' });
    
    try {
      const { data } = await api.put('/auth/profile', { name });
      setUser({ name: data.name, email: data.email, phone: data.phone });
      setMessage({ text: 'Profile updated successfully!', type: 'success' });
      setIsEditing(false);
    } catch (err) {
      setMessage({ text: err.response?.data?.message || 'Failed to update profile', type: 'error' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-2xl mx-auto h-full">
      <h1 className="text-3xl font-bold mb-6 text-primary flex items-center gap-2">
        <User className="w-8 h-8" />
        My Profile
      </h1>

      <div className="glass-panel p-8 rounded-3xl">
        {message.text && (
          <div className={`mb-6 p-4 rounded-xl text-sm ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleUpdate} className="space-y-6">
          <div className="space-y-4">
            {/* Name Field */}
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Name</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" />
                </div>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={!isEditing}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-100 dark:bg-white/5 border border-transparent focus:border-primary focus:bg-white dark:focus:bg-white/10 outline-none transition-all dark:text-white disabled:opacity-70"
                />
              </div>
            </div>

            {/* Email Field (Read Only) */}
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input 
                  type="email" 
                  value={email || 'Not provided'}
                  disabled
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-100 dark:bg-white/5 border border-transparent outline-none dark:text-gray-400 text-gray-500 opacity-70"
                />
              </div>
              <p className="text-xs text-gray-400 mt-1">Email is verified during login and cannot be changed here.</p>
            </div>

            {/* Phone Field (Read Only) */}
            <div>
              <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Mobile Number</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Phone className="h-5 w-5 text-gray-400" />
                </div>
                <input 
                  type="text" 
                  value={phone || 'Not provided'}
                  disabled
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-100 dark:bg-white/5 border border-transparent outline-none dark:text-gray-400 text-gray-500 opacity-70"
                />
              </div>
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-4">
            {!isEditing ? (
              <button 
                type="button" 
                onClick={(e) => { e.preventDefault(); setIsEditing(true); }}
                className="px-6 py-2 bg-primary/10 text-primary rounded-xl font-bold hover:bg-primary/20 transition-all"
              >
                Edit Profile
              </button>
            ) : (
              <>
                <button 
                  type="button" 
                  onClick={() => { setIsEditing(false); setName(user?.name || ''); }}
                  className="px-6 py-2 bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200 rounded-xl font-bold hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={isLoading}
                  className="px-6 py-2 bg-primary text-white rounded-xl font-bold hover:bg-primary/90 transition-all flex items-center gap-2"
                >
                  <Save className="w-5 h-5" />
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </button>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
