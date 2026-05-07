import { useState } from 'react';
import { Volume2, ChevronDown, ChevronUp, Plane, Hotel, Utensils, AlertTriangle, ShoppingBag } from 'lucide-react';

const phraseCategories = [
  {
    id: 'airport',
    name: 'Airport & Travel',
    icon: Plane,
    color: 'bg-blue-500',
    phrases: [
      { en: 'Where is the baggage claim?', translation: '¿Dónde está el reclamo de equipaje?', lang: 'es' },
      { en: 'I have a connecting flight.', translation: 'Tengo un vuelo de conexión.', lang: 'es' },
      { en: 'Where is terminal 2?', translation: '¿Dónde está la terminal 2?', lang: 'es' },
    ]
  },
  {
    id: 'hotel',
    name: 'Hotel & Accommodation',
    icon: Hotel,
    color: 'bg-purple-500',
    phrases: [
      { en: 'I have a reservation.', translation: 'Tengo una reserva.', lang: 'es' },
      { en: 'Is breakfast included?', translation: '¿Está incluido el desayuno?', lang: 'es' },
      { en: 'I need a late checkout.', translation: 'Necesito salir tarde.', lang: 'es' },
    ]
  },
  {
    id: 'restaurant',
    name: 'Restaurant & Dining',
    icon: Utensils,
    color: 'bg-orange-500',
    phrases: [
      { en: 'A table for two, please.', translation: 'Una mesa para dos, por favor.', lang: 'es' },
      { en: 'Can I have the menu?', translation: '¿Me puede traer el menú?', lang: 'es' },
      { en: 'The check, please.', translation: 'La cuenta, por favor.', lang: 'es' },
    ]
  },
  {
    id: 'emergency',
    name: 'Emergency',
    icon: AlertTriangle,
    color: 'bg-red-500',
    phrases: [
      { en: 'I need help.', translation: 'Necesito ayuda.', lang: 'es' },
      { en: 'Call an ambulance.', translation: 'Llame a una ambulancia.', lang: 'es' },
      { en: 'I lost my passport.', translation: 'Perdí mi pasaporte.', lang: 'es' },
    ]
  },
  {
    id: 'shopping',
    name: 'Shopping',
    icon: ShoppingBag,
    color: 'bg-green-500',
    phrases: [
      { en: 'How much does this cost?', translation: '¿Cuánto cuesta esto?', lang: 'es' },
      { en: 'Do you take credit cards?', translation: '¿Aceptan tarjetas de crédito?', lang: 'es' },
      { en: 'It is too expensive.', translation: 'Es demasiado caro.', lang: 'es' },
    ]
  }
];

const Phrasebook = () => {
  const [openCategory, setOpenCategory] = useState('airport');

  const handleSpeak = (text, lang) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = lang;
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Text-to-speech not supported.");
    }
  };

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto h-full flex flex-col overflow-y-auto custom-scrollbar">
      <div className="mb-8 text-center md:text-left">
        <h1 className="text-3xl md:text-4xl font-bold mb-2">Travel Phrasebook</h1>
        <p className="text-gray-500 dark:text-gray-400">Essential phrases for your journey. (Currently showing Spanish examples)</p>
      </div>

      <div className="space-y-4 pb-20">
        {phraseCategories.map((category) => {
          const Icon = category.icon;
          const isOpen = openCategory === category.id;
          
          return (
            <div key={category.id} className="glass-panel rounded-2xl overflow-hidden transition-all duration-300">
              <button 
                onClick={() => setOpenCategory(isOpen ? null : category.id)}
                className="w-full flex items-center justify-between p-5 hover:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl text-white ${category.color} shadow-lg shadow-${category.color}/30`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h2 className="text-xl font-bold">{category.name}</h2>
                </div>
                {isOpen ? <ChevronUp className="w-6 h-6 text-gray-400" /> : <ChevronDown className="w-6 h-6 text-gray-400" />}
              </button>

              {isOpen && (
                <div className="p-5 pt-0 border-t border-white/5 bg-black/5 dark:bg-black/20">
                  <div className="grid grid-cols-1 gap-3 mt-4">
                    {category.phrases.map((phrase, idx) => (
                      <div key={idx} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700 hover:border-primary/50 transition-colors">
                        <div className="flex-1 mb-3 md:mb-0">
                          <p className="text-sm text-gray-500 font-medium mb-1">{phrase.en}</p>
                          <p className="text-lg font-bold text-gray-800 dark:text-gray-100">{phrase.translation}</p>
                        </div>
                        <button 
                          onClick={() => handleSpeak(phrase.translation, phrase.lang)}
                          className="self-start md:self-auto p-3 rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all"
                        >
                          <Volume2 className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Phrasebook;
