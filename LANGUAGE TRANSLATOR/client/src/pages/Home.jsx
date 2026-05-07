import { useState, useRef } from 'react';
import { ArrowRightLeft, Mic, MicOff, Volume2, Copy, Image as ImageIcon, Loader2 } from 'lucide-react';
import Tesseract from 'tesseract.js';
import api from '../utils/api';
import LanguageSelector from '../components/LanguageSelector';

const languages = [
  { code: 'auto', name: 'Auto Detect', nativeName: 'Auto Detect' },
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'ko', name: 'Korean', nativeName: '한국어' },
  { code: 'zh', name: 'Chinese', nativeName: '中文' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ' },
];

const Home = () => {
  const [sourceLang, setSourceLang] = useState('auto');
  const [targetLang, setTargetLang] = useState('hi');
  const [sourceText, setSourceText] = useState('');
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [autoDetectRomanized, setAutoDetectRomanized] = useState(true);
  const [transliterationInfo, setTransliterationInfo] = useState(null);
  
  const [isListening, setIsListening] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);
  const fileInputRef = useRef(null);

  const handleTranslate = async () => {
    if (!sourceText.trim()) return;
    
    setIsTranslating(true);
    setTransliterationInfo(null);
    try {
      // Call backend which handles translation and history saving
      const { data } = await api.post('/translate', {
        text: sourceText,
        sourceLang,
        targetLang,
        autoDetectRomanized
      });
      
      if (data) {
        if (data.translatedText) setTranslatedText(data.translatedText);
        if (data.isRomanized) {
          setTransliterationInfo({
            detectedLanguage: data.detectedLanguage,
            nativeScript: data.nativeScript
          });
        }
      }
    } catch (error) {
      console.error('Translation error:', error);
      setTranslatedText('Error translating text. Please try again.');
    } finally {
      setIsTranslating(false);
    }
  };

  const swapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    setSourceText(translatedText);
    setTranslatedText(sourceText);
    setTransliterationInfo(null);
  };

  const handleSpeak = (text, lang) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel(); // Stop any ongoing speech
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang === 'auto' ? 'en-US' : lang;
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Text-to-speech not supported in your browser.");
    }
  };

  const handleListen = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }
    
    if (isListening) {
      // If we had a reference to recognition, we could stop it.
      // For simplicity, we just toggle UI state, it stops automatically after silence.
      setIsListening(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = sourceLang === 'auto' ? 'en-US' : sourceLang;
    recognition.interimResults = false;
    
    recognition.onstart = () => setIsListening(true);
    
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setSourceText(prev => prev ? prev + ' ' + transcript : transcript);
    };
    
    recognition.onerror = (event) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
    };
    
    recognition.onend = () => setIsListening(false);
    
    recognition.start();
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setIsExtracting(true);
    try {
      const result = await Tesseract.recognize(file, 'eng', {
        logger: m => console.log(m)
      });
      if (result.data.text) {
        setSourceText(result.data.text);
      } else {
        alert("Could not extract any text from the image.");
      }
    } catch (error) {
      console.error("OCR Error:", error);
      alert("Error extracting text from image.");
    } finally {
      setIsExtracting(false);
      // Reset input so the same file can be selected again
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto h-full flex flex-col">
      <div className="flex flex-col md:flex-row gap-4 mb-4">
        {/* Language Selectors */}
        <div className="flex-1 glass-panel rounded-2xl flex items-center justify-between shadow-sm z-20">
          <LanguageSelector 
            value={sourceLang} 
            onChange={setSourceLang} 
            languages={languages} 
          />
        </div>
        
        <button 
          onClick={swapLanguages}
          className="p-4 rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all self-center shadow-lg hover:scale-110 active:scale-95"
        >
          <ArrowRightLeft className="w-6 h-6" />
        </button>

        <div className="flex-1 glass-panel rounded-2xl flex items-center justify-between shadow-sm z-10">
          <LanguageSelector 
            value={targetLang} 
            onChange={setTargetLang} 
            languages={languages} 
          />
        </div>
      </div>

      <div className="flex items-center gap-2 mb-6 px-2">
        <label className="relative inline-flex items-center cursor-pointer">
          <input type="checkbox" className="sr-only peer" checked={autoDetectRomanized} onChange={(e) => setAutoDetectRomanized(e.target.checked)} />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-white/20 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
          <span className="ml-3 text-sm font-medium text-gray-700 dark:text-gray-300">Auto-detect Romanized Input (e.g., Hinglish, Tenglish)</span>
        </label>
      </div>

      <div className="flex flex-col md:flex-row gap-4 flex-1 min-h-0">
        {/* Source Text Area */}
        <div className="flex-1 glass-panel rounded-3xl p-6 flex flex-col focus-within:ring-2 focus-within:ring-primary/50 transition-all">
          <textarea
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            placeholder="Type text to translate..."
            className="w-full flex-1 bg-transparent resize-none outline-none text-xl md:text-2xl dark:text-white placeholder:text-gray-400"
          />
          <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200 dark:border-white/10">
            <div className="flex gap-2 text-gray-500">
              <button 
                onClick={handleListen}
                className={`p-2 rounded-full transition-colors ${isListening ? 'bg-red-500 text-white animate-pulse' : 'hover:bg-gray-100 dark:hover:bg-white/10'}`} 
                title="Voice Input"
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>
              <button 
                onClick={() => handleSpeak(sourceText, sourceLang)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors" 
                title="Listen"
              >
                <Volume2 className="w-5 h-5" />
              </button>
              
              <input 
                type="file" 
                accept="image/*" 
                className="hidden" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                disabled={isExtracting}
                className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors disabled:opacity-50" 
                title="Image Translation (OCR)"
              >
                {isExtracting ? <Loader2 className="w-5 h-5 animate-spin" /> : <ImageIcon className="w-5 h-5" />}
              </button>
            </div>
            <button 
              onClick={handleTranslate}
              disabled={isTranslating || !sourceText}
              className="px-6 py-2 bg-primary text-white rounded-full font-semibold disabled:opacity-50 hover:bg-primary/90 transition-all shadow-md active:scale-95"
            >
              {isTranslating ? 'Translating...' : 'Translate'}
            </button>
          </div>
        </div>

        {/* Target Text Area */}
        <div className="flex-1 glass-panel rounded-3xl p-6 flex flex-col bg-primary/5 dark:bg-primary/10">
          
          {transliterationInfo && (
            <div className="mb-4 p-3 bg-primary/10 border border-primary/20 rounded-xl text-sm transition-all shadow-sm">
              <p className="text-gray-700 dark:text-gray-200 flex items-center gap-2">
                <span className="font-semibold text-primary px-2 py-1 bg-white/50 dark:bg-black/20 rounded-md">
                  Detected {transliterationInfo.detectedLanguage}
                </span> 
                <span>→</span>
                <span className="font-medium text-lg">{transliterationInfo.nativeScript}</span>
              </p>
            </div>
          )}

          <div className="w-full flex-1 text-xl md:text-2xl dark:text-white break-words overflow-y-auto custom-scrollbar">
            {translatedText ? (
              <p>{translatedText}</p>
            ) : (
              <p className="text-gray-400">Translation will appear here...</p>
            )}
          </div>
          <div className="flex justify-start gap-2 mt-4 pt-4 border-t border-gray-200 dark:border-white/10 text-gray-500">
            <button 
              onClick={() => {
                navigator.clipboard.writeText(translatedText);
                alert("Copied to clipboard!");
              }}
              className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors" 
              title="Copy"
            >
              <Copy className="w-5 h-5" />
            </button>
            <button 
              onClick={() => handleSpeak(translatedText, targetLang)}
              className="p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded-full transition-colors" 
              title="Listen"
            >
              <Volume2 className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
