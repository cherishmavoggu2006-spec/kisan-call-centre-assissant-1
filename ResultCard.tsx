
import React, { useState, useCallback, useEffect } from 'react';
import { AssistantResponse, AppLanguage } from '../types';
import { COLORS, ICONS } from '../constants';
import { getTranslation } from '../translations';

interface ResultCardProps {
  title: string;
  data: AssistantResponse | null;
  isLoading: boolean;
  language: AppLanguage;
  type: 'offline' | 'online';
}

const ResultCard: React.FC<ResultCardProps> = ({ title, data, isLoading, language, type }) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const t = (key: string) => getTranslation(language, key);
  
  const stopSpeech = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  const speak = useCallback((text: string) => {
    stopSpeech();
    // Clean text for TTS: remove markdown and ensure smooth flow
    const cleanText = text
      .replace(/[*#_~`]/g, '') // Remove markdown symbols
      .replace(/[-•]/g, '. ') // Replace bullets with periods
      .replace(/\s+/g, ' ')  // Normalize whitespace
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Set speed back to normal (1.0) as requested
    utterance.rate = 1.0; 
    utterance.pitch = 1.0;
    
    // Language Mapping for TTS (Regional Accents)
    utterance.lang = language === AppLanguage.HINDI ? 'hi-IN' : language === AppLanguage.TELUGU ? 'te-IN' : 'en-IN';
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, [language, stopSpeech]);

  // Auto-speak on data completion
  useEffect(() => {
    if (data && !isLoading) {
      const timer = setTimeout(() => {
        if (type === 'online') {
          const fullText = `${data.title}. ${data.summary}. ${data.keyPoints.join(". ")}. ${data.instructions.join(". ")}`;
          speak(fullText);
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [data, isLoading, type, speak]);

  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl shadow-md p-8 animate-pulse border border-gray-100 h-full">
        <div className="h-6 bg-gray-100 rounded-lg w-1/3 mb-6"></div>
        <div className="space-y-3">
          <div className="h-4 bg-gray-50 rounded-lg w-full"></div>
          <div className="h-4 bg-gray-50 rounded-lg w-full"></div>
          <div className="h-4 bg-gray-50 rounded-lg w-2/3"></div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="bg-gray-100/50 border-2 border-dashed border-gray-200 rounded-3xl p-10 flex flex-col items-center justify-center text-gray-400 text-center h-full">
        <p className="font-medium">{t('no_results')}</p>
      </div>
    );
  }

  return (
    <div className={`bg-white rounded-3xl shadow-xl border-t-8 p-8 relative overflow-hidden flex flex-col h-full transition-all hover:shadow-2xl`} style={{ borderTopColor: type === 'online' ? COLORS.accent : COLORS.primary }}>
      {data.isLowConfidence && (
        <div className="absolute top-0 left-0 right-0 bg-red-50 text-red-600 text-[10px] font-bold py-1 px-8 text-center uppercase tracking-widest border-b border-red-100">
          ⚠️ {t('low_confidence_warning')}
        </div>
      )}
      
      <div className="flex justify-between items-start mb-6 pt-4">
        <div className="flex-1 pr-4">
          <h3 className="text-xl font-extrabold mb-1" style={{ color: COLORS.text }}>
             {data.title}
          </h3>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{type === 'online' ? '🧠 AI-Generated Response' : '📂 Record Retrieval'}</p>
        </div>
        <div className="flex gap-2">
          {!isSpeaking ? (
            <button 
              onClick={() => speak(`${data.title}. ${data.summary}. ${data.keyPoints.join(". ")}. ${data.instructions.join(". ")}`)}
              className="p-3 rounded-2xl bg-gray-50 text-gray-600 hover:bg-green-50 hover:text-green-700 transition-all border border-gray-100 shadow-sm"
              title={t('play_voice')}
            >
              <ICONS.Speaker />
            </button>
          ) : (
            <button 
              onClick={stopSpeech}
              className="p-3 rounded-2xl bg-red-50 text-red-600 hover:bg-red-100 transition-all border border-red-200 shadow-sm animate-pulse"
              title={t('stop_voice')}
            >
              <span className="text-sm">⏹</span>
            </button>
          )}
        </div>
      </div>

      <div className="mb-6 bg-gray-50/50 p-4 rounded-2xl border border-gray-100">
        <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">{t('summary_label')}</h4>
        <p className="text-gray-800 leading-relaxed font-semibold text-base">{data.summary}</p>
      </div>

      <div className="mb-6">
        <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">{t('key_points_label')}</h4>
        <ul className="grid grid-cols-1 gap-2">
          {data.keyPoints.map((point, idx) => (
            <li key={idx} className="flex gap-2 text-gray-700 text-sm font-medium">
              <span className="text-amber-500">✨</span> {point}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex-grow mb-8">
        <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">{t('action_steps_label')}</h4>
        <div className="space-y-3">
          {data.instructions.map((step, idx) => (
            <div key={idx} className="flex gap-4 p-3 bg-white border border-gray-100 rounded-xl shadow-sm">
              <span className="w-6 h-6 flex items-center justify-center bg-green-100 text-green-700 rounded-full text-xs font-bold shrink-0">{idx + 1}</span>
              <p className="text-gray-700 text-sm font-medium">{step}</p>
            </div>
          ))}
        </div>
      </div>

      {(data.dosage || data.safetyNotes) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-8">
          {data.dosage && (
            <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4">
              <p className="text-[9px] font-bold text-amber-800 uppercase tracking-widest mb-1">{t('dosage_label')}</p>
              <p className="text-xs text-amber-900 font-bold">📌 {data.dosage}</p>
            </div>
          )}
          {data.safetyNotes && (
            <div className="bg-red-50 border border-red-100 rounded-2xl p-4">
              <p className="text-[9px] font-bold text-red-800 uppercase tracking-widest mb-1">{t('safety_label')}</p>
              <p className="text-xs text-red-900 font-bold">🛡️ {data.safetyNotes}</p>
            </div>
          )}
        </div>
      )}

      <div className="pt-6 border-t border-gray-100 mt-auto">
        <div className="flex justify-between items-center mb-4">
           <span className={`text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-widest ${
            data.confidence === 'High' ? 'bg-green-100 text-green-700' : 
            data.confidence === 'Medium' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
          }`}>
            {t('confidence_label')} {data.confidence}
          </span>
          <p className="text-[8px] text-gray-300 font-bold uppercase tracking-widest max-w-[150px] truncate">{data.citation}</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
           <button 
            onClick={() => {
              navigator.clipboard.writeText(`${data.title}\n\n${data.summary}\n\n${data.instructions.join('\n')}`);
              alert('Copied to clipboard!');
            }}
            className="py-3 bg-gray-50 text-gray-600 text-xs font-bold rounded-xl hover:bg-gray-100 transition-all border border-gray-100"
          >
            📋 {t('copy')}
          </button>
          <a 
            href={`whatsapp://send?text=${encodeURIComponent(`${data.title}: ${data.summary}`)}`}
            className="py-3 bg-green-50 text-green-700 text-xs font-bold rounded-xl hover:bg-green-100 transition-all border border-green-100 text-center"
          >
            💬 {t('share')}
          </a>
        </div>
      </div>
    </div>
  );
};

export default ResultCard;
