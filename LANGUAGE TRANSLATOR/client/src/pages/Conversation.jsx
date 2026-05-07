import { useState } from 'react';
import { Mic, ArrowDownUp, Volume2 } from 'lucide-react';
import api from '../utils/api';
import LanguageSelector from '../components/LanguageSelector';

const languages = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
];

const Conversation = () => {
  const [langA, setLangA] = useState('en');
  const [langB, setLangB] = useState('es');
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [activeUser, setActiveUser] = useState('A'); // 'A' or 'B'
  const [isTranslating, setIsTranslating] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const sourceLang = activeUser === 'A' ? langA : langB;
    const targetLang = activeUser === 'A' ? langB : langA;
    const currentText = inputText;
    
    setInputText('');
    setIsTranslating(true);

    try {
      const { data } = await api.post('/translate', {
        text: currentText,
        sourceLang,
        targetLang
      });

      if (data && data.translatedText) {
        setMessages(prev => [...prev, {
          id: Date.now(),
          sender: activeUser,
          original: currentText,
          translated: data.translatedText,
          sourceLang,
          targetLang
        }]);

        // Auto-play the translation
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(data.translatedText);
          utterance.lang = targetLang;
          window.speechSynthesis.speak(utterance);
        }
      }
    } catch (error) {
      console.error('Translation error in conversation:', error);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleSpeak = (text, lang) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden relative">
      {/* Settings Bar */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md p-2 rounded-full shadow-lg border border-gray-200 dark:border-white/10 w-11/12 max-w-2xl">
        <div className="flex-1">
          <LanguageSelector value={langA} onChange={setLangA} languages={languages} />
        </div>
        <div className="p-2 bg-gray-100 dark:bg-white/10 rounded-full text-gray-500">
          <ArrowDownUp className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <LanguageSelector value={langB} onChange={setLangB} languages={languages} />
        </div>
      </div>

      <div className="flex-1 flex flex-col md:flex-row pt-20 pb-4 px-4 gap-4 max-w-6xl mx-auto w-full">
        {/* User A Area (Top/Left) */}
        <div className={`flex-1 flex flex-col glass-panel rounded-3xl p-4 transition-all duration-300 ${activeUser === 'A' ? 'ring-2 ring-primary/50 bg-primary/5 dark:bg-primary/10' : 'opacity-70 scale-[0.98]'}`}>
          <div className="text-center text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">
            {languages.find(l => l.code === langA)?.nativeName}
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col justify-end space-y-4 mb-4 pr-2">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex flex-col ${msg.sender === 'A' ? 'items-end' : 'items-start'}`}>
                {msg.sender === 'A' ? (
                  <div className="bg-primary text-white rounded-2xl rounded-tr-sm px-4 py-3 max-w-[80%] shadow-md">
                    {msg.original}
                  </div>
                ) : (
                  <div className="bg-white dark:bg-slate-700 rounded-2xl rounded-tl-sm px-4 py-3 max-w-[80%] shadow-sm border border-gray-100 dark:border-slate-600 group flex flex-col">
                    <span className="text-lg font-medium">{msg.translated}</span>
                    <span className="text-xs text-gray-500 mt-1">{msg.original}</span>
                    <button onClick={() => handleSpeak(msg.translated, langA)} className="mt-2 self-start opacity-0 group-hover:opacity-100 transition-opacity">
                      <Volume2 className="w-4 h-4 text-primary" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="flex gap-2">
            <input 
              type="text" 
              value={activeUser === 'A' ? inputText : ''}
              onChange={(e) => {
                setActiveUser('A');
                setInputText(e.target.value);
              }}
              placeholder="Type or speak..."
              className="flex-1 bg-white dark:bg-slate-800 rounded-full px-6 py-4 outline-none border border-transparent focus:border-primary shadow-sm"
            />
            <button 
              type="button"
              className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-white transition-colors flex-shrink-0"
              onClick={() => setActiveUser('A')}
            >
              <Mic className="w-6 h-6" />
            </button>
          </form>
        </div>

        {/* User B Area (Bottom/Right) */}
        <div className={`flex-1 flex flex-col glass-panel rounded-3xl p-4 transition-all duration-300 ${activeUser === 'B' ? 'ring-2 ring-primary/50 bg-primary/5 dark:bg-primary/10' : 'opacity-70 scale-[0.98]'}`}>
          <div className="text-center text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">
            {languages.find(l => l.code === langB)?.nativeName}
          </div>
          
          <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col justify-end space-y-4 mb-4 pr-2">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex flex-col ${msg.sender === 'B' ? 'items-end' : 'items-start'}`}>
                {msg.sender === 'B' ? (
                  <div className="bg-primary text-white rounded-2xl rounded-tr-sm px-4 py-3 max-w-[80%] shadow-md">
                    {msg.original}
                  </div>
                ) : (
                  <div className="bg-white dark:bg-slate-700 rounded-2xl rounded-tl-sm px-4 py-3 max-w-[80%] shadow-sm border border-gray-100 dark:border-slate-600 group flex flex-col">
                    <span className="text-lg font-medium">{msg.translated}</span>
                    <span className="text-xs text-gray-500 mt-1">{msg.original}</span>
                    <button onClick={() => handleSpeak(msg.translated, langB)} className="mt-2 self-start opacity-0 group-hover:opacity-100 transition-opacity">
                      <Volume2 className="w-4 h-4 text-primary" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="flex gap-2">
            <input 
              type="text" 
              value={activeUser === 'B' ? inputText : ''}
              onChange={(e) => {
                setActiveUser('B');
                setInputText(e.target.value);
              }}
              placeholder="Escribe o habla..."
              className="flex-1 bg-white dark:bg-slate-800 rounded-full px-6 py-4 outline-none border border-transparent focus:border-primary shadow-sm"
            />
            <button 
              type="button"
              className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-white transition-colors flex-shrink-0"
              onClick={() => setActiveUser('B')}
            >
              <Mic className="w-6 h-6" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Conversation;
