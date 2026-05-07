import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';

const LanguageSelector = ({ value, onChange, languages }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const selectedLang = languages.find(l => l.code === value) || languages[0];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl transition-all outline-none dark:text-white"
      >
        <div className="flex items-center gap-3">
          <span className="text-xl font-medium">{selectedLang.nativeName}</span>
          <span className="text-sm text-gray-500 dark:text-gray-400">({selectedLang.name})</span>
        </div>
        <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 w-full mt-2 bg-white dark:bg-slate-800 border border-gray-100 dark:border-white/10 shadow-2xl rounded-xl z-50 overflow-hidden max-h-64 overflow-y-auto custom-scrollbar flex flex-col py-2 backdrop-blur-md">
          {languages.map((lang) => (
            <button
              key={lang.code}
              onClick={() => {
                onChange(lang.code);
                setIsOpen(false);
              }}
              className={`flex items-center justify-between w-full p-3 text-left hover:bg-primary/10 transition-colors ${
                value === lang.code ? 'bg-primary/5 text-primary' : 'text-gray-800 dark:text-gray-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-lg font-medium">{lang.nativeName}</span>
                <span className="text-sm opacity-70">({lang.name})</span>
              </div>
              {value === lang.code && <Check className="w-5 h-5 text-primary" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default LanguageSelector;
