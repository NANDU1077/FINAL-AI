import { Outlet, Link, useLocation } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { Moon, Sun, Languages, MessageSquare, Book, History, User } from 'lucide-react';

const Layout = () => {
  const { theme, toggleTheme, user } = useStore();
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Translate', icon: Languages },
    { path: '/conversation', label: 'Conversation', icon: MessageSquare },
    { path: '/phrasebook', label: 'Phrasebook', icon: Book },
    { path: '/history', label: 'History', icon: History },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row transition-colors duration-300">
      {/* Sidebar / Bottom Nav */}
      <nav className="fixed md:relative bottom-0 md:bottom-auto w-full md:w-64 glass-panel border-t md:border-t-0 md:border-r border-white/10 z-50 flex flex-row md:flex-col justify-around md:justify-start items-center md:items-stretch py-3 md:py-6 md:px-4 shrink-0">
        <div className="hidden md:flex items-center gap-3 px-4 mb-10 text-primary font-bold text-2xl">
          <Languages className="w-8 h-8" />
          TravelLingo
        </div>

        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex flex-col md:flex-row items-center gap-1 md:gap-3 p-2 md:p-3 rounded-xl transition-all ${
                isActive 
                  ? 'text-primary bg-primary/10 font-medium' 
                  : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-white/5 hover:text-gray-900 dark:hover:text-gray-100'
              }`}
            >
              <Icon className="w-6 h-6 md:w-5 md:h-5" />
              <span className="text-[10px] md:text-base">{item.label}</span>
            </Link>
          );
        })}

        <div className="hidden md:block mt-auto pt-6 border-t border-gray-200 dark:border-white/10">
          <div className="flex items-center justify-between px-4 mb-4">
            <span className="text-sm text-gray-500 dark:text-gray-400">Theme</span>
            <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-gray-700 dark:text-gray-300 transition-colors">
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
          {user ? (
            <Link to="/profile" className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-100 dark:hover:bg-white/5 transition-colors">
              <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 truncate">
                <div className="text-sm font-medium dark:text-white truncate">{user.name}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.email || user.phone}</div>
              </div>
            </Link>
          ) : (
            <Link to="/auth" className="flex items-center justify-center gap-2 w-full p-3 bg-primary text-white rounded-xl hover:bg-primary/90 transition-colors font-medium">
              <User className="w-5 h-5" />
              Sign In
            </Link>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0 h-[100dvh]">
        <div className="md:hidden flex justify-between items-center p-4 glass-panel border-b border-white/10 sticky top-0 z-40">
          <div className="flex items-center gap-2 text-primary font-bold text-xl">
            <Languages className="w-6 h-6" />
            TravelLingo
          </div>
          <button onClick={toggleTheme} className="p-2 rounded-full bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300">
            {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </div>
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
