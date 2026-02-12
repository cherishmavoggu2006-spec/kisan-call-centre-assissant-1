
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { COLORS, ICONS, SAMPLE_QUERIES, CROP_OPTIONS, FARM_SIZES, MARKET_DATA, COLD_STORAGE_DATA, SCHEMES_DATA } from './constants';
import { AppLanguage, AssistantResponse, FarmerProfile, FarmSize, LocationData, MarketPrice, ColdStorage, Scheme, DiagnosisResult } from './types';
import { getTranslation } from './translations';
import { retrieveOfflineAnswer, formatOfflineResponse } from './services/retrieval';
import { getOnlineAnswer, analyzeCropHealth, detectLanguage, translateOfflineResult } from './services/gemini';
import { calculateDistance, getCurrentPosition, getReverseGeocode } from './services/location';
import ResultCard from './components/ResultCard';
import FeedbackWidget from './components/FeedbackWidget';

// View components and their prop interfaces

interface ProfileViewProps {
  profile: FarmerProfile;
  setProfile: React.Dispatch<React.SetStateAction<FarmerProfile>>;
  isEditingProfile: boolean;
  setIsEditingProfile: React.Dispatch<React.SetStateAction<boolean>>;
  t: (key: string) => string;
  detectLocation: () => Promise<void>;
}

const ProfileView: React.FC<ProfileViewProps> = ({ profile, setProfile, isEditingProfile, setIsEditingProfile, t, detectLocation }) => {
  const handleSave = () => {
    localStorage.setItem('farmer_profile', JSON.stringify(profile));
    setIsEditingProfile(false);
    alert(t('profile_updated'));
  };

  return (
    <div className="bg-white rounded-3xl shadow-xl p-8 lg:p-10 border border-green-50 animate-in fade-in slide-in-from-bottom-4">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-3xl font-bold text-gray-800">{t('profile_title')}</h2>
        <button 
          onClick={() => isEditingProfile ? handleSave() : setIsEditingProfile(true)}
          className={`px-6 py-2 rounded-xl font-bold transition-all ${isEditingProfile ? 'bg-green-600 text-white hover:bg-green-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
        >
          {isEditingProfile ? t('profile_save') : t('profile_edit')}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-2">{t('profile_name')}</label>
            <input 
              disabled={!isEditingProfile}
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              className="w-full p-4 rounded-2xl border-2 border-gray-100 focus:border-green-500 outline-none disabled:bg-gray-50/50"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-2">{t('profile_phone')}</label>
            <input 
              disabled={!isEditingProfile}
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              className="w-full p-4 rounded-2xl border-2 border-gray-100 focus:border-green-500 outline-none disabled:bg-gray-50/50"
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-2">{t('profile_farm_size')}</label>
            <select 
              disabled={!isEditingProfile}
              value={profile.farmSize}
              onChange={(e) => setProfile({ ...profile, farmSize: e.target.value as any })}
              className="w-full p-4 rounded-2xl border-2 border-gray-100 focus:border-green-500 outline-none disabled:bg-gray-50/50"
            >
              {FARM_SIZES.map(s => <option key={s} value={s as FarmSize}>{t(`farm_${s.toLowerCase()}`)}</option>)}
            </select>
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-2">{t('profile_location')}</label>
            <div className="flex gap-2">
              <input 
                disabled={!isEditingProfile}
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                className="flex-1 p-4 rounded-2xl border-2 border-gray-100 focus:border-green-500 outline-none disabled:bg-gray-50/50"
              />
              {isEditingProfile && (
                <button onClick={detectLocation} className="p-4 bg-green-50 text-green-700 rounded-2xl hover:bg-green-100 transition-all border border-green-100">
                  📍
                </button>
              )}
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 px-2">{t('profile_crops')}</label>
            <div className="flex flex-wrap gap-2 p-2 min-h-[100px] border-2 border-gray-100 rounded-2xl bg-gray-50/30">
              {CROP_OPTIONS.map(crop => (
                <button
                  key={crop}
                  disabled={!isEditingProfile}
                  onClick={() => {
                    const crops = profile.crops.includes(crop) 
                      ? profile.crops.filter(c => c !== crop)
                      : [...profile.crops, crop];
                    setProfile({ ...profile, crops });
                  }}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                    profile.crops.includes(crop) 
                      ? 'bg-green-600 text-white border-green-700 shadow-md' 
                      : 'bg-white text-gray-500 border-gray-200 hover:border-green-200'
                  } disabled:opacity-80`}
                >
                  {crop}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface MarketsViewProps {
  t: (key: string) => string;
  navToMap: (lat: number, lng: number) => void;
}

const MarketsView: React.FC<MarketsViewProps> = ({ t, navToMap }) => {
  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4">
      <section>
        <h2 className="text-3xl font-bold mb-8 text-gray-800 flex items-center gap-3">
          <span className="p-2 rounded-xl bg-amber-100 text-amber-700"><ICONS.Market /></span>
          {t('crop_prices')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MARKET_DATA.map((market) => (
            <div key={market.id} className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100 hover:shadow-xl transition-all group">
              <div className="flex justify-between items-start mb-4">
                <span className="px-3 py-1 bg-green-50 text-green-700 text-[10px] font-bold rounded-lg border border-green-100 uppercase tracking-wider">{market.cropName}</span>
                <span className="text-[10px] text-gray-400 font-bold uppercase">{market.distance} km away</span>
              </div>
              <h3 className="text-lg font-bold text-gray-800 mb-4">{market.marketName}</h3>
              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm"><span className="text-gray-500">Min</span><span className="font-bold text-gray-800">₹{market.minPrice}</span></div>
                <div className="flex justify-between text-sm"><span className="text-gray-500">Max</span><span className="font-bold text-gray-800">₹{market.maxPrice}</span></div>
                <div className="flex justify-between p-3 bg-green-50 rounded-xl"><span className="text-green-800 font-bold text-sm">Modal</span><span className="text-green-800 font-extrabold text-lg">₹{market.modalPrice}</span></div>
              </div>
              <button onClick={() => navToMap(market.location.lat, market.location.lng)} className="w-full py-3 bg-gray-50 text-gray-600 text-xs font-bold rounded-xl hover:bg-green-600 hover:text-white transition-all flex items-center justify-center gap-2">
                🗺️ {t('navigate')}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-3xl font-bold mb-8 text-gray-800 flex items-center gap-3">
          <span className="p-2 rounded-xl bg-blue-100 text-blue-700">❄️</span>
          {t('cold_storage')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {COLD_STORAGE_DATA.map((storage) => (
            <div key={storage.id} className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-gray-100 hover:shadow-xl transition-all flex flex-col sm:flex-row gap-6">
              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-2">{storage.name}</h3>
                <p className="text-xs text-gray-400 mb-4">📞 {storage.contact} • 📍 {storage.distance} km</p>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-3 bg-gray-50 rounded-xl"><p className="text-[9px] text-gray-400 font-bold uppercase mb-1">Available</p><p className="text-sm font-bold text-gray-800">{storage.available}</p></div>
                  <div className="p-3 bg-gray-50 rounded-xl"><p className="text-[9px] text-gray-400 font-bold uppercase mb-1">Cost</p><p className="text-sm font-bold text-gray-800">{storage.cost}</p></div>
                </div>
              </div>
              <div className="flex items-center">
                <button onClick={() => storage.location && navToMap(storage.location.lat, storage.location.lng)} className="px-6 py-4 bg-blue-600 text-white font-bold rounded-2xl hover:bg-blue-700 transition-all shadow-lg shadow-blue-200">
                  {t('navigate')}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

interface SchemesViewProps {
  t: (key: string) => string;
}

const SchemesView: React.FC<SchemesViewProps> = ({ t }) => {
  return (
    <div className="animate-in fade-in slide-in-from-bottom-4">
      <h2 className="text-3xl font-bold mb-10 text-gray-800">{t('schemes_title')}</h2>
      <div className="space-y-8">
        {SCHEMES_DATA.map((scheme) => (
          <div key={scheme.id} className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden hover:shadow-2xl transition-all">
            <div className="p-8 md:p-10">
              <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
                <span className="px-4 py-1.5 bg-amber-100 text-amber-700 text-[10px] font-bold rounded-full border border-amber-200 uppercase tracking-widest">
                  {t(`category_${scheme.category.toLowerCase().replace(' ', '_')}`)}
                </span>
                <a href={scheme.link} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-green-700 hover:underline flex items-center gap-1">
                  {t('view_official')} ↗
                </a>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">{scheme.name}</h3>
              <p className="text-gray-600 mb-8 leading-relaxed">{scheme.description}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-gray-50/50 rounded-3xl p-6 border border-gray-100">
                  <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">{t('eligibility')}</h4>
                  <p className="text-sm text-gray-700 font-medium leading-relaxed">{scheme.eligibility}</p>
                </div>
                <div className="bg-green-50/30 rounded-3xl p-6 border border-green-50">
                  <h4 className="text-xs font-bold text-green-700/50 uppercase tracking-widest mb-3">{t('benefits')}</h4>
                  <p className="text-sm text-gray-700 font-medium leading-relaxed">{scheme.benefits}</p>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface CropHealthViewProps {
  previewUrl: string | null;
  analyzingImage: boolean;
  diagnosis: DiagnosisResult | null;
  handleImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  t: (key: string) => string;
  fileInputRef: React.RefObject<HTMLInputElement>;
  speak: (text: string) => void;
  isSpeaking: boolean;
  stopSpeech: () => void;
}

const CropHealthView: React.FC<CropHealthViewProps> = ({ 
  previewUrl, analyzingImage, diagnosis, handleImageUpload, t, fileInputRef, speak, isSpeaking, stopSpeech 
}) => {
  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4">
      <section className="bg-white rounded-[2.5rem] shadow-xl p-8 md:p-12 border border-green-50 text-center">
        <h2 className="text-3xl font-bold mb-4 text-gray-800">{t('nav_crop_health')}</h2>
        <p className="text-gray-500 mb-10 max-w-lg mx-auto leading-relaxed">{t('nav_crop_health_desc') || "Take a clear photo of your crop's leaves for an instant AI-powered health diagnosis."}</p>
        
        <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleImageUpload} />
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button onClick={() => fileInputRef.current?.click()} className="px-10 py-5 bg-green-700 text-white rounded-3xl font-bold text-lg shadow-xl shadow-green-900/20 hover:bg-green-800 transition-all flex items-center justify-center gap-3 active:scale-95">
             📸 {t('capture_photo')}
          </button>
          <button onClick={() => fileInputRef.current?.click()} className="px-10 py-5 bg-white text-green-700 border-2 border-green-100 rounded-3xl font-bold text-lg hover:bg-green-50 transition-all active:scale-95">
             📁 {t('upload_image')}
          </button>
        </div>
      </section>

      {previewUrl && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div className="bg-white rounded-[2.5rem] p-4 shadow-sm border border-gray-100 overflow-hidden aspect-square flex items-center justify-center relative">
             <img src={previewUrl} alt="Crop Preview" className="w-full h-full object-cover rounded-[2rem]" />
             {analyzingImage && (
               <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center">
                 <div className="w-12 h-12 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mb-4"></div>
                 <p className="text-green-700 font-bold animate-pulse">{t('analyzing_health')}</p>
               </div>
             )}
          </div>

          <div className="flex flex-col gap-6">
            {diagnosis ? (
               <div className="bg-white rounded-[2.5rem] shadow-xl border-t-8 border-green-600 p-8 flex-grow">
                  <div className="flex justify-between items-start mb-8">
                    <div>
                      <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-2">{t('diagnosis_result')}</h3>
                      <div className="flex items-center gap-3">
                        <span className={`text-2xl font-black ${
                          diagnosis.status === 'Healthy' ? 'text-green-600' : 
                          diagnosis.status === 'Disease' ? 'text-amber-600' : 
                          diagnosis.status === 'Pest' ? 'text-red-600' : 'text-blue-600'
                        }`}>
                          {t(`status_${diagnosis.status.toLowerCase()}`)}
                        </span>
                        <span className="px-3 py-1 bg-gray-100 text-[10px] font-bold text-gray-500 rounded-lg">{(diagnosis.confidence * 100).toFixed(0)}% {t('confidence_label')}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => isSpeaking ? stopSpeech() : speak(diagnosis.voiceText)}
                      className={`p-4 rounded-2xl transition-all ${isSpeaking ? 'bg-red-50 text-red-600 border-red-100 animate-pulse' : 'bg-green-50 text-green-700 border-green-100 hover:bg-green-100'} border shadow-sm`}
                    >
                      {isSpeaking ? '⏹' : <ICONS.Speaker />}
                    </button>
                  </div>

                  <div className="mb-8">
                    <p className="text-gray-700 leading-relaxed font-medium">{diagnosis.diagnosis}</p>
                  </div>

                  <div>
                    {/* Fixed typo: added missing opening bracket for h4 tag */}
                    <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">{t('suggested_actions')}</h4>
                    <ul className="space-y-4">
                      {diagnosis.recommendations.map((rec, i) => (
                        <li key={i} className="flex gap-4 p-4 bg-gray-50/50 rounded-2xl border border-gray-100 text-sm text-gray-700 font-medium">
                          <span className="text-green-600">✓</span> {rec}
                        </li>
                      ))}
                    </ul>
                  </div>
               </div>
            ) : !analyzingImage && (
              <div className="h-full bg-gray-100/30 border-2 border-dashed border-gray-200 rounded-[2.5rem] flex flex-col items-center justify-center text-gray-400 p-10 text-center">
                <p className="font-bold">{t('wait_ai')}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const App: React.FC = () => {
  // --- APP STATE ---
  const [activeTab, setActiveTab] = useState<'helpdesk' | 'profile' | 'markets' | 'schemes' | 'crop_health'>('helpdesk');
  const [language, setLanguage] = useState<AppLanguage>(() => (localStorage.getItem('app_lang') as AppLanguage) || AppLanguage.ENGLISH);
  const [query, setQuery] = useState('');
  const [onlineMode, setOnlineMode] = useState(true);
  const [loading, setLoading] = useState(false);
  const [offlineResult, setOfflineResult] = useState<AssistantResponse | null>(null);
  const [onlineResult, setOnlineResult] = useState<AssistantResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isSidebarOpen, setSidebarOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Crop Health & Voice State
  const [analyzingImage, setAnalyzingImage] = useState(false);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const hasSpokenRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState<FarmerProfile>(() => {
    const saved = localStorage.getItem('farmer_profile');
    return saved ? JSON.parse(saved) : {
      name: 'Ramesh Kumar', phone: '9876543210', farmSize: 'Medium', crops: ['Wheat', 'Mustard'], location: 'Haryana, India', language: AppLanguage.ENGLISH
    };
  });
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // --- HELPERS ---
  const t = useCallback((key: string) => getTranslation(language, key), [language]);
  
  const greeting = useMemo(() => {
    const hour = currentTime.getHours();
    if (hour < 12) return t('greeting_morning');
    if (hour < 17) return t('greeting_afternoon');
    if (hour < 21) return t('greeting_evening');
    return t('greeting_night');
  }, [currentTime, t]);

  useEffect(() => {
    document.title = `${t('app_name')} | ${t('app_tagline')}`;
  }, [language, t]);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    localStorage.setItem('app_lang', language);
  }, [language]);

  const handleSearch = useCallback(async (searchQuery?: string, targetLang?: AppLanguage) => {
    const activeQuery = searchQuery || query;
    const finalLang = targetLang || language;
    if (!activeQuery.trim()) return;

    setLoading(true); setError(null); setOfflineResult(null); setOnlineResult(null);
    try {
      // 1. Retrieval
      const offlineDocs = retrieveOfflineAnswer(activeQuery);
      let initialOffline = formatOfflineResponse(offlineDocs);
      
      // 2. Offline Translation if needed
      if (initialOffline && finalLang !== AppLanguage.ENGLISH) {
        initialOffline = await translateOfflineResult(initialOffline, finalLang);
      }
      setOfflineResult(initialOffline);

      // 3. Online AI in Target Language
      if (onlineMode) {
        try { 
          setOnlineResult(await getOnlineAnswer(activeQuery, offlineDocs, finalLang)); 
        }
        catch (err) { setError(t('error_online')); }
      }
    } catch (err) { setError(t('error_generic')); } finally { setLoading(false); }
  }, [query, onlineMode, t, language]);

  const handleVoiceInput = useCallback(() => {
    if (isListening) {
      setIsListening(false);
      return;
    }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in your browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    
    recognition.lang = language === AppLanguage.HINDI ? 'hi-IN' : language === AppLanguage.TELUGU ? 'te-IN' : 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = async (event: any) => {
      const transcript = event.results[0][0].transcript;
      setQuery(transcript);
      
      const detected = await detectLanguage(transcript);
      if (detected !== language) {
        setLanguage(detected);
      }
      
      handleSearch(transcript, detected);
    };
    recognition.start();
  }, [language, isListening, handleSearch]);

  const detectLocation = async () => {
    try {
      const pos = await getCurrentPosition();
      const { latitude, longitude } = pos.coords;
      const geo = await getReverseGeocode(latitude, longitude);
      const loc: LocationData = { latitude, longitude, district: geo.district || 'Karnal', state: geo.state || 'Haryana' };
      setProfile(prev => ({ ...prev, locationData: loc, location: `${loc.district}, ${loc.state}` }));
      localStorage.setItem('farmer_profile', JSON.stringify({ ...profile, locationData: loc, location: `${loc.district}, ${loc.state}` }));
    } catch (err) { alert("Location permission denied. Please enter manually."); }
  };

  const navToMap = (lat: number, lng: number) => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
  };

  const handleTabChange = (tab: any) => {
    setActiveTab(tab);
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  const stopSpeech = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  const speak = useCallback((text: string) => {
    stopSpeech();
    const cleanText = text
      .replace(/[*#_~`]/g, '') // Remove markdown symbols
      .replace(/[-•]/g, '. ') // Replace bullets with periods
      .replace(/\s+/g, ' ')  // Normalize whitespace
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    // Restoration of normal speech rate (1.0)
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.lang = language === AppLanguage.HINDI ? 'hi-IN' : language === AppLanguage.TELUGU ? 'te-IN' : 'en-IN';
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, [language, stopSpeech]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPreviewUrl(URL.createObjectURL(file));
    setAnalyzingImage(true);
    setDiagnosis(null);
    hasSpokenRef.current = false;
    stopSpeech();

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64Data = (reader.result as string).split(',')[1];
      try {
        const result = await analyzeCropHealth(base64Data, file.type, language);
        setDiagnosis(result);
        if (!hasSpokenRef.current) {
          speak(result.voiceText);
          hasSpokenRef.current = true;
        }
      } catch (err) {
        alert(t('error_generic'));
      } finally {
        setAnalyzingImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // --- DASHBOARD VIEW ---
  return (
    <div className="flex min-h-screen bg-[#FFF7F0]">
      {isSidebarOpen && <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden transition-opacity" onClick={() => setSidebarOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-[#F3F3F3] border-r border-gray-200 transform transition-transform duration-300 lg:relative lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'}`}>
        <div className="h-full flex flex-col p-6 overflow-y-auto relative">
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden absolute top-4 right-4 p-2 bg-white rounded-full shadow-sm text-gray-500 hover:text-green-700 ring-2 ring-gray-100 focus:outline-none">✕</button>
          <div className="flex items-center gap-3 mb-10"><div className="p-2.5 rounded-xl bg-green-100 text-green-700 shadow-sm"><ICONS.Leaf /></div><h1 className="text-xl font-bold tracking-tight" style={{ color: COLORS.primary }}>{t('app_name')}</h1></div>
          
          <div className="mb-6 px-2">
            <div className="flex items-center gap-2 mb-4">
               <div className="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center text-xs font-bold">{profile.name[0]}</div>
               <div className="overflow-hidden"><p className="text-xs font-bold text-gray-800 truncate">{t('logged_in_as')}: {profile.name}</p></div>
            </div>
            <div className={`flex items-center gap-2 px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider ${onlineMode ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
              <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${onlineMode ? 'bg-blue-500' : 'bg-green-500'}`}></div>
              {onlineMode ? t('online_mode_active') : t('offline_mode_active')}
            </div>
          </div>

          <nav className="space-y-3 mb-10">
            <button onClick={() => handleTabChange('helpdesk')} className={`w-full flex items-center gap-3 p-4 rounded-2xl font-bold text-sm transition-all ${activeTab === 'helpdesk' ? 'bg-green-600 text-white shadow-lg shadow-green-900/20' : 'text-gray-500 hover:bg-white hover:shadow-sm'}`}><ICONS.Home /> {t('nav_helpdesk')}</button>
            <button onClick={() => handleTabChange('crop_health')} className={`w-full flex items-center gap-3 p-4 rounded-2xl font-bold text-sm transition-all ${activeTab === 'crop_health' ? 'bg-green-600 text-white shadow-lg shadow-green-900/20' : 'text-gray-500 hover:bg-white hover:shadow-sm'}`}>🔍 {t('nav_crop_health')}</button>
            <button onClick={() => handleTabChange('profile')} className={`w-full flex items-center gap-3 p-4 rounded-2xl font-bold text-sm transition-all ${activeTab === 'profile' ? 'bg-green-600 text-white shadow-lg shadow-green-900/20' : 'text-gray-500 hover:bg-white hover:shadow-sm'}`}><ICONS.User /> {t('nav_profile')}</button>
            <button onClick={() => handleTabChange('markets')} className={`w-full flex items-center gap-3 p-4 rounded-2xl font-bold text-sm transition-all ${activeTab === 'markets' ? 'bg-green-600 text-white shadow-lg shadow-green-900/20' : 'text-gray-500 hover:bg-white hover:shadow-sm'}`}><ICONS.Market /> {t('nav_markets')}</button>
            <button onClick={() => handleTabChange('schemes')} className={`w-full flex items-center gap-3 p-4 rounded-2xl font-bold text-sm transition-all ${activeTab === 'schemes' ? 'bg-green-600 text-white shadow-lg shadow-green-900/20' : 'text-gray-500 hover:bg-white hover:shadow-sm'}`}><ICONS.Scheme /> {t('nav_schemes')}</button>
          </nav>
          
          <div className="space-y-6">
            <section><label className="block text-[10px] font-bold text-gray-400 uppercase mb-3 px-2 tracking-widest">{t('language_label')}</label><select value={language} onChange={(e) => setLanguage(e.target.value as AppLanguage)} className="w-full p-4 bg-white border border-gray-200 rounded-2xl text-sm focus:ring-2 focus:ring-green-500 outline-none shadow-sm"><option value={AppLanguage.ENGLISH}>{t('lang_en')}</option><option value={AppLanguage.HINDI}>{t('lang_hi')}</option><option value={AppLanguage.TELUGU}>{t('lang_te')}</option></select></section>
            
            <section>
              <label className="block text-[10px] font-bold text-gray-400 uppercase mb-3 px-2 tracking-widest">{t('mode_label')}</label>
              <div className="space-y-2">
                <button onClick={() => setOnlineMode(false)} className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${!onlineMode ? 'bg-green-50 border-green-500' : 'bg-white border-gray-200 text-gray-400'}`}><span className="text-xs font-bold">{t('mode_offline')}</span>{!onlineMode && <span className="text-green-600">✓</span>}</button>
                <button onClick={() => setOnlineMode(true)} className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${onlineMode ? 'bg-blue-50 border-blue-500' : 'bg-white border-gray-200 text-gray-400'}`}><span className="text-xs font-bold">{t('mode_online')}</span>{onlineMode && <span className="text-blue-600">✓</span>}</button>
              </div>
            </section>
            
            <button className="w-full py-3 bg-gray-200 text-gray-600 rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-gray-300 transition-all">
              🛠️ {t('admin_dashboard')}
            </button>
          </div>
          <div className="mt-auto pt-10 text-[10px] text-gray-400 text-center uppercase tracking-widest font-medium">{t('copyright')}</div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200 py-4 px-6 lg:px-12 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(true)} className="lg:hidden p-3 bg-white rounded-xl shadow-sm text-gray-600 hover:bg-green-50">☰</button>
            <div className="hidden sm:block"><h2 className="text-sm font-bold text-gray-800">{greeting}, {profile.name} 🌾</h2><p className="text-[10px] text-gray-400 font-medium uppercase tracking-widest">{currentTime.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })} | {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p></div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setActiveTab('profile')} className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center text-green-700 font-bold border-2 border-white shadow-sm hover:scale-105 transition-transform">{profile.name[0]}</button>
          </div>
        </header>

        <main className="max-w-6xl mx-auto w-full px-6 lg:px-12 py-10 space-y-10">
          {activeTab === 'profile' ? (
            <ProfileView profile={profile} setProfile={setProfile} isEditingProfile={isEditingProfile} setIsEditingProfile={setIsEditingProfile} t={t} detectLocation={detectLocation} />
          ) : activeTab === 'markets' ? (
            <MarketsView t={t} navToMap={navToMap} />
          ) : activeTab === 'schemes' ? (
            <SchemesView t={t} />
          ) : activeTab === 'crop_health' ? (
            <CropHealthView previewUrl={previewUrl} analyzingImage={analyzingImage} diagnosis={diagnosis} handleImageUpload={handleImageUpload} t={t} fileInputRef={fileInputRef} speak={speak} isSpeaking={isSpeaking} stopSpeech={stopSpeech} />
          ) : (
            <>
              <div className="bg-white rounded-3xl shadow-sm border border-green-100 p-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-4"><div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center text-green-700 text-xl font-bold shadow-inner">{profile.name[0]}</div><div><h3 className="font-bold text-gray-800">{profile.name}</h3><p className="text-xs text-gray-400">📍 {profile.location} • 🌾 {t(`farm_${profile.farmSize.toLowerCase()}`)}</p></div></div>
                <div className="flex gap-2">{profile.crops.slice(0, 3).map(c => <span key={c} className="px-3 py-1 bg-gray-50 text-[10px] font-bold uppercase rounded-lg border border-gray-100">{c}</span>)}</div>
              </div>

              <section className="bg-white rounded-3xl shadow-xl p-8 lg:p-10 border border-green-50">
                <h2 className="text-3xl font-bold mb-8 text-gray-800">{t('ask_question')}</h2>
                <div className="relative group">
                  <textarea value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t('placeholder')} className="w-full h-44 p-6 rounded-2xl border-2 border-gray-100 focus:border-green-500 outline-none text-xl resize-none bg-gray-50/50" />
                  <button onClick={handleVoiceInput} className={`absolute bottom-5 right-5 p-5 rounded-2xl transition-all shadow-xl ${isListening ? 'bg-red-500 animate-pulse' : 'bg-green-600 hover:bg-green-700'}`} style={{ color: '#fff' }}>{isListening ? <span className="text-xs font-bold">{t('listening')}</span> : <ICONS.Mic />}</button>
                </div>
                <button onClick={() => handleSearch()} disabled={loading || !query.trim()} className="w-full mt-8 py-5 rounded-2xl text-xl font-bold shadow-2xl transition-all bg-green-800 text-white disabled:opacity-50 flex items-center justify-center gap-3 active:scale-[0.98]">
                  {loading ? <div className="w-7 h-7 border-4 border-white/30 border-t-white rounded-full animate-spin"></div> : <>🚀 {t('get_advice')}</>}
                </button>
              </section>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <ResultCard title={t('offline_answer')} data={offlineResult} isLoading={loading} language={language} type="offline" />
                <ResultCard title={t('online_answer')} data={onlineResult} isLoading={loading} language={language} type="online" />
              </div>
              {(offlineResult || onlineResult) && !loading && <FeedbackWidget query={query} language={language} />}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;
