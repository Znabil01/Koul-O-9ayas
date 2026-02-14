
import React, { useState, useEffect, useRef } from 'react';
import { Camera, Image as ImageIcon, Loader2, Sparkles, Plus, History as HistoryIcon, UserCircle, CheckCircle2, Trash2, Home, Info, ShieldAlert, Check, Eraser, WifiOff, ChevronDown, Dumbbell, Footprints, Droplets, Zap, HeartPulse, Timer, Utensils, Moon, Sun, Wind, Waves, Coffee, Brain, ChefHat, Soup, Pizza, Sandwich, Egg, Globe, MapPin, ChevronLeft, ArrowRight } from 'lucide-react';
import Layout from './components/Layout';
import ProfileForm from './components/ProfileForm';
import AnalysisResult from './components/AnalysisResult';
import CameraView from './components/CameraView';
import InstallBanner from './components/InstallBanner';
import { UserProfile, HealthGoal, MealRecord, AnalysisResponse } from './types';
import { analyzeMealImage } from './services/geminiService';
import { getMealRecordsPaginated, saveMealRecord, deleteMealRecord, clearAllMealRecords } from './services/dbService';

const DEFAULT_PROFILE: UserProfile = {
  age: 30,
  gender: 'M',
  height: 175,
  weight: 75,
  goal: HealthGoal.WEIGHT_LOSS,
  preferences: '',
  country: 'Maroc'
};

const PAGE_SIZE = 10;
const MAX_IMAGE_SIZE = 1024;
const COMPRESSION_QUALITY = 0.7;

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState('analyze');
  const [selectedMealTime, setSelectedMealTime] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('nutrivision_profile');
    if (saved) {
      const parsed = JSON.parse(saved);
      return { ...DEFAULT_PROFILE, ...parsed };
    }
    return DEFAULT_PROFILE;
  });
  
  const [history, setHistory] = useState<MealRecord[]>([]);
  const [hasMoreHistory, setHasMoreHistory] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [showDisclaimer, setShowDisclaimer] = useState(() => {
    return localStorage.getItem('koul_o9ayas_disclaimer_accepted') !== 'true';
  });
  const [analyzing, setAnalyzing] = useState(false);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [currentRecordId, setCurrentRecordId] = useState<string | null>(null);
  const [currentResult, setCurrentResult] = useState<AnalysisResponse | null>(null);
  const [currentImage, setCurrentImage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('nutrivision_profile', JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    loadHistory(true);
  }, []);

  const loadHistory = async (reset = false) => {
    if (isLoadingHistory) return;
    setIsLoadingHistory(true);
    try {
      const offset = reset ? 0 : history.length;
      const { records, hasMore } = await getMealRecordsPaginated(PAGE_SIZE, offset);
      if (reset) {
        setHistory(records);
      } else {
        setHistory(prev => [...prev, ...records]);
      }
      setHasMoreHistory(hasMore);
    } catch (err) {
      console.error("Failed to load history:", err);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const acceptDisclaimer = () => {
    localStorage.setItem('koul_o9ayas_disclaimer_accepted', 'true');
    setShowDisclaimer(false);
  };

  const compressImage = (dataUrl: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > height) {
          if (width > MAX_IMAGE_SIZE) {
            height *= MAX_IMAGE_SIZE / width;
            width = MAX_IMAGE_SIZE;
          }
        } else {
          if (height > MAX_IMAGE_SIZE) {
            width *= MAX_IMAGE_SIZE / height;
            height = MAX_IMAGE_SIZE;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', COMPRESSION_QUALITY));
      };
      img.onerror = () => reject(new Error("Compression failed"));
      img.src = dataUrl;
    });
  };

  const processImage = async (dataUrl: string) => {
    if (isOffline) {
      alert("L'analyse nécessite une connexion internet. Veuillez vérifier votre réseau.");
      return;
    }
    setAnalyzing(true);
    setCurrentResult(null);
    setCurrentRecordId(null);
    setIsCameraOpen(false);
    try {
      const compressedImage = await compressImage(dataUrl);
      setCurrentImage(compressedImage);
      const base64 = compressedImage.split(',')[1];
      const result = await analyzeMealImage(base64, profile);
      setCurrentResult(result);
      const newId = Date.now().toString();
      const record: MealRecord = {
        id: newId,
        timestamp: new Date(),
        imageUrl: compressedImage,
        analysis: result
      };
      setCurrentRecordId(newId);
      await saveMealRecord(record);
      setHistory(prev => [record, ...prev]);
    } catch (err) {
      console.error(err);
      alert("Erreur d'analyse. Vérifiez votre connexion.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result) processImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const deleteHistoryItem = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (window.confirm("Voulez-vous supprimer cette analyse ?")) {
      try {
        await deleteMealRecord(id);
        setHistory(prev => prev.filter(item => item.id !== id));
      } catch (err) {
        console.error("Erreur suppression:", err);
      }
    }
  };

  const handleClearAllHistory = async () => {
    if (window.confirm("Effacer tout votre historique ?")) {
      try {
        await clearAllMealRecords();
        setHistory([]);
        setHasMoreHistory(false);
      } catch (err) {
        console.error("Failed to clear history:", err);
      }
    }
  };

  const goHome = () => {
    setCurrentResult(null);
    setCurrentImage(null);
    setCurrentRecordId(null);
    setSelectedMealTime(null);
    setActiveTab('analyze');
  };

  const getMealRecommendations = (goal: HealthGoal, country: string) => {
    const isMaroc = country === 'Maroc';
    
    // Dataset localisé étendu
    const localMeals = {
      [HealthGoal.WEIGHT_LOSS]: {
        Matin: [
          { title: "Belboula légère", desc: "Soupe d'orge parfumée au thym, peu de sel.", kcal: 180 },
          { title: "Pain d'orge & Jben", desc: "Fromage frais naturel et pain complet local.", kcal: 220 },
          { title: "Orange & Cannelle", desc: "Fruits frais avec une touche d'épices digestives.", kcal: 110 }
        ],
        Midi: [
          { title: "Tajine de Daurade", desc: "Poisson blanc aux légumes vapeurs de saison.", kcal: 340 },
          { title: "Taktouka & Poulet", desc: "Poivrons grillés et brochettes de dinde épicées.", kcal: 390 },
          { title: "Lentilles (Loubia)", desc: "Version légère aux herbes fraîches et ail.", kcal: 410 }
        ],
        Soir: [
          { title: "Bissara fine", desc: "Fèves sèches veloutées avec cumin et citron.", kcal: 250 },
          { title: "Harira légère", desc: "Soupe de légumes mixés, sans farine ni riz.", kcal: 160 },
          { title: "Omelette Berbère", desc: "Œufs aux tomates et cumin, cuit à l'eau ou vapeur.", kcal: 210 }
        ]
      },
      [HealthGoal.DIABETIC]: {
        Matin: [
          { title: "Œufs au cumin", desc: "Source de protéines stable sans pic glycémique.", kcal: 155 },
          { title: "Amandes & Noix", desc: "Une poignée pour les bons lipides.", kcal: 180 },
          { title: "Pain d'orge fin", desc: "Tranche fine de pain complet traditionnel.", kcal: 190 }
        ],
        Midi: [
          { title: "Tajine 7 légumes", desc: "Focus sur les navets et courges, sans P.D.T.", kcal: 310 },
          { title: "Kefta grillée", desc: "Bœuf maigre haché, herbes et salade verte.", kcal: 380 },
          { title: "Poisson au four", desc: "Daurade aux herbes et poivrons frais.", kcal: 320 }
        ],
        Soir: [
          { title: "Soupe de lentilles", desc: "Riche en fibres pour réguler le sucre.", kcal: 280 },
          { title: "Velouté de légumes", desc: "Courgettes, oignons et curcuma.", kcal: 140 },
          { title: "Salade de pois chiches", desc: "Persillade, citron et oignons rouges.", kcal: 290 }
        ]
      },
      [HealthGoal.HYPERTENSION]: {
        Matin: [{ title: "Pain d'orge sans sel", desc: "Accompagné d'huile d'olive vierge.", kcal: 230 }, { title: "Infusion de Thym", desc: "Parfait pour la tension artérielle.", kcal: 20 }, { title: "Pomme verte", desc: "Riche en potassium.", kcal: 90 }],
        Midi: [{ title: "Poisson vapeur", desc: "Herbes fraîches et citron.", kcal: 310 }, { title: "Salade de betteraves", desc: "Excellent pour les artères.", kcal: 140 }, { title: "Couscous légumes", desc: "Semoule d'orge et légumes racines.", kcal: 450 }],
        Soir: [{ title: "Soupe de céleri", desc: "Drainant et apaisant.", kcal: 120 }, { title: "Yaourt nature", desc: "Riche en calcium.", kcal: 110 }, { title: "Salade de concombre", desc: "Hydratation maximale.", kcal: 60 }]
      }
    };

    const internationalMeals = {
      [HealthGoal.WEIGHT_LOSS]: {
        Matin: [
          { title: "Skyr & Baies", desc: "Yaourt protéiné et antioxydants.", kcal: 170 },
          { title: "Avocado Toast", desc: "Pain de seigle et purée d'avocat.", kcal: 260 },
          { title: "Omelette Épinards", desc: "Blancs d'œufs et pousses vertes.", kcal: 190 }
        ],
        Midi: [
          { title: "Poke Bowl Saumon", desc: "Riz noir, poisson frais et légumes.", kcal: 480 },
          { title: "Salade Quinoa", desc: "Feta légère, concombre et menthe.", kcal: 350 },
          { title: "Poulet Vapeur", desc: "Escalope de dinde et brocolis.", kcal: 310 }
        ],
        Soir: [
          { title: "Soupe de Courges", desc: "Velouté léger sans crème.", kcal: 150 },
          { title: "Papillote Merlu", desc: "Poisson blanc et citron vert.", kcal: 210 },
          { title: "Salade de Tomates", desc: "Mozzarella légère et basilic.", kcal: 180 }
        ]
      }
    };

    const base: any = isMaroc ? localMeals : internationalMeals;
    const goals = base[goal] || base[HealthGoal.WEIGHT_LOSS];
    return goals;
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'analyze':
        return (
          <div className="space-y-6">
            <InstallBanner />
            {!currentResult && !analyzing && (
              <div className="text-center py-6 px-4 space-y-8 animate-in fade-in slide-in-from-top-4 duration-700">
                <div className="mx-auto w-24 h-24 bg-[#1E0F1C]/10 rounded-[2.5rem] flex items-center justify-center text-[#1E0F1C] mb-2 rotate-3 shadow-sm border border-[#1E0F1C]/20">
                  <Sparkles size={40} className="animate-pulse" />
                </div>
                <div>
                  <h2 className="text-3xl font-black text-[#1E0F1C] mb-2 leading-tight">Bonjour !</h2>
                  <p className="text-slate-600 max-w-xs mx-auto text-sm font-medium leading-relaxed">Prêt pour votre analyse nutritionnelle ? Scannez votre plat en un clic.</p>
                </div>

                <div className="flex flex-col gap-4 max-w-sm mx-auto w-full">
                  <button onClick={() => setIsCameraOpen(true)} disabled={isOffline} className="flex items-center justify-center gap-3 font-bold py-4 rounded-3xl transition-all shadow-xl bg-[#1E0F1C] text-white hover:bg-[#1E0F1C]/90 active:scale-95 disabled:opacity-50"><Camera size={22} />Scanner mon repas</button>
                  <button onClick={() => fileInputRef.current?.click()} disabled={isOffline} className="flex items-center justify-center gap-3 font-bold py-4 rounded-3xl transition-all border-2 bg-white text-[#1E0F1C] border-[#1E0F1C] hover:bg-slate-50 active:scale-95 disabled:opacity-50"><ImageIcon size={20} />Importer une photo</button>
                  <button onClick={() => {setActiveTab('recommandations'); setSelectedMealTime(null);}} className="flex items-center justify-center gap-3 font-bold py-4 rounded-3xl transition-all bg-[#1E0F1C]/10 text-[#1E0F1C] border border-[#1E0F1C]/20 shadow-sm hover:bg-[#1E0F1C]/20 active:scale-95"><ChefHat size={20} />Inspiration Repas</button>
                  <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
                </div>
              </div>
            )}
            {analyzing && (
              <div className="flex flex-col items-center justify-center py-24 space-y-6">
                <div className="relative"><Loader2 className="animate-spin text-[#1E0F1C]" size={48} /></div>
                <p className="text-sm font-bold text-[#1E0F1C] uppercase tracking-[0.2em]">Analyse Koul O'9ayas...</p>
              </div>
            )}
            {currentResult && currentImage && (
              <div className="space-y-6 pb-4 animate-in fade-in slide-in-from-bottom-6 duration-500">
                <div className="relative rounded-[2rem] overflow-hidden shadow-2xl aspect-square border-4 border-white"><img src={currentImage} className="w-full h-full object-cover" alt="Meal" /></div>
                <AnalysisResult analysis={currentResult} goal={profile.goal} />
                <div className="grid grid-cols-2 gap-4">
                  <button onClick={() => {setCurrentResult(null); setCurrentImage(null);}} className="bg-[#1E0F1C] text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg active:scale-95"><Plus size={20} /> Nouveau Scan</button>
                  <button onClick={goHome} className="bg-white text-[#1E0F1C] border border-[#1E0F1C]/10 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 shadow-sm active:scale-95"><Home size={20} /> Accueil</button>
                </div>
              </div>
            )}
          </div>
        );

      case 'recommandations':
        const meals = getMealRecommendations(profile.goal, profile.country);
        const mealTimes = [
          { name: 'Matin', icon: Sun, img: 'https://images.unsplash.com/photo-1494390248081-4e521a5940db?auto=format&fit=crop&q=80&w=800', desc: 'Débutez avec vitalité' },
          { name: 'Midi', icon: Utensils, img: 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&q=80&w=800', desc: 'Équilibre et terroir' },
          { name: 'Soir', icon: Moon, img: 'https://images.unsplash.com/photo-1515516969-d4008cc6241a?auto=format&fit=crop&q=80&w=800', desc: 'Légèreté pour la nuit' }
        ];

        return (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header Toujours Visible */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-black text-[#1E0F1C]">Inspiration {profile.country}</h2>
                <p className="text-[#1E0F1C]/60 text-[10px] font-black uppercase tracking-wider">{profile.goal}</p>
              </div>
              <div className="bg-[#1E0F1C] p-3 rounded-2xl text-white shadow-md"><ChefHat size={28} /></div>
            </div>

            {/* Bloc Menu Conseillé Toujours Visible */}
            <div className="bg-gradient-to-br from-[#1E0F1C] to-[#3a1d37] rounded-[2rem] p-6 text-white shadow-xl relative overflow-hidden">
               <h3 className="text-lg font-bold mb-1 flex items-center gap-2"><Utensils size={20} /> Menu Conseillé</h3>
               <p className="text-white/70 text-xs font-medium mb-4 leading-relaxed">Plats optimisés pour vos objectifs et adaptés aux produits disponibles en {profile.country}.</p>
               <div className="flex gap-4">
                 <div className="flex-1 bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10"><p className="text-[9px] font-bold text-white/50 uppercase tracking-widest">Type</p><p className="font-bold text-xs">{profile.country === 'Maroc' ? 'Terroir' : 'International'}</p></div>
                 <div className="flex-1 bg-white/10 backdrop-blur-md rounded-2xl p-3 border border-white/10"><p className="text-[9px] font-bold text-white/50 uppercase tracking-widest">Focus</p><p className="font-bold text-xs truncate">{profile.goal}</p></div>
               </div>
            </div>

            {/* Grille d'Images Interactives OU Liste des Propositions */}
            {!selectedMealTime ? (
              <div className="grid gap-4 pb-10">
                {mealTimes.map((time) => (
                  <button 
                    key={time.name}
                    onClick={() => setSelectedMealTime(time.name)}
                    className="relative w-full h-40 rounded-[2.5rem] overflow-hidden group shadow-lg active:scale-[0.98] transition-all"
                  >
                    <img src={time.img} className="absolute inset-0 w-full h-full object-cover transition-transform group-hover:scale-110 duration-700" alt={time.name} />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1E0F1C] via-[#1E0F1C]/30 to-transparent"></div>
                    <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between">
                      <div>
                        <div className="flex items-center gap-2 text-white mb-1">
                          <time.icon size={18} />
                          <h4 className="text-xl font-black">{time.name}</h4>
                        </div>
                        <p className="text-white/70 text-[10px] font-bold uppercase tracking-wider">{time.desc}</p>
                      </div>
                      <div className="bg-white/20 backdrop-blur-md p-2 rounded-xl text-white border border-white/20">
                        <ArrowRight size={18} />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-6 pb-10 animate-in fade-in slide-in-from-right-4 duration-400">
                <div className="flex items-center gap-3">
                  <button onClick={() => setSelectedMealTime(null)} className="p-2 bg-white rounded-xl text-[#1E0F1C] shadow-sm active:scale-90 transition-all border border-[#1E0F1C]/10"><ChevronLeft size={20} /></button>
                  <h4 className="font-black text-[#1E0F1C] uppercase tracking-widest text-sm">{selectedMealTime} : 3 Propositions</h4>
                </div>
                
                <div className="grid gap-3">
                  {meals[selectedMealTime]?.map((item: any, i: number) => (
                    <div key={i} className="bg-white p-4 rounded-[1.5rem] shadow-sm border border-[#1E0F1C]/5 flex gap-4 transition-transform hover:translate-x-1 duration-300 group items-center">
                      <div className="bg-[#FAE3DE] w-14 h-14 rounded-2xl flex flex-col items-center justify-center shrink-0 border border-[#1E0F1C]/10 group-hover:scale-105 transition-all">
                        <span className="text-xs font-black text-[#1E0F1C]">{item.kcal}</span>
                        <span className="text-[7px] font-black text-[#1E0F1C]/50 uppercase">kcal</span>
                      </div>
                      <div className="flex-1">
                        <h5 className="font-black text-[#1E0F1C] text-sm tracking-tight">{item.title}</h5>
                        <p className="text-slate-500 text-[10px] mt-1 font-semibold leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
                
                <button onClick={() => setSelectedMealTime(null)} className="w-full bg-[#1E0F1C]/5 text-[#1E0F1C] font-black py-4 rounded-3xl text-[10px] uppercase tracking-widest active:scale-95 transition-all">Retour aux catégories</button>
              </div>
            )}
            
            <button onClick={goHome} className="w-full bg-white/50 backdrop-blur-sm text-[#1E0F1C]/60 font-bold py-4 rounded-3xl flex items-center justify-center gap-2 mb-8 border border-[#1E0F1C]/10 active:scale-95 transition-all">Retour Accueil</button>
          </div>
        );

      case 'history':
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-black text-[#1E0F1C]">Journal</h2>
              {history.length > 0 && <button onClick={handleClearAllHistory} className="px-4 py-1.5 text-[10px] font-bold text-rose-500 bg-rose-50 rounded-full uppercase tracking-widest border border-rose-100 active:scale-95 transition-all">Tout effacer</button>}
            </div>
            {history.length === 0 && !isLoadingHistory ? (
              <div className="text-center py-24 text-slate-300 bg-white/40 rounded-[2rem] border border-[#1E0F1C]/5 shadow-inner">
                <HistoryIcon size={48} className="mx-auto mb-4 opacity-10" /><p className="text-xs font-bold uppercase tracking-widest text-[#1E0F1C]/30">Aucun historique</p>
              </div>
            ) : (
              <div className="space-y-4 pb-10">
                {history.map((record) => (
                  <div key={record.id} className="group bg-white p-3 rounded-2xl shadow-sm border border-[#1E0F1C]/5 flex gap-4 relative cursor-pointer active:scale-[0.98] transition-all" onClick={() => {setCurrentResult(record.analysis); setCurrentImage(record.imageUrl); setCurrentRecordId(record.id); setActiveTab('analyze');}}>
                    <img src={record.imageUrl} className="w-16 h-16 rounded-xl object-cover shrink-0 shadow-sm" alt="Meal" />
                    <div className="flex-1 min-w-0 pr-10">
                      <p className="text-[10px] font-bold text-slate-400 mb-1">{new Date(record.timestamp).toLocaleDateString('fr-FR')}</p>
                      <h5 className="text-[#1E0F1C] font-bold text-sm truncate">{record.analysis.visualAnalysis[0]}</h5>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-emerald-600 font-bold text-xs">{record.analysis.nutrients.calories} kcal</span>
                        <div className="w-1 h-1 bg-slate-200 rounded-full"></div>
                        <span className="text-[#1E0F1C]/40 font-bold text-[10px]">{record.analysis.healthScore}/10</span>
                      </div>
                    </div>
                    <button onClick={(e) => deleteHistoryItem(e, record.id)} className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-slate-200 hover:text-rose-500 transition-colors"><Trash2 size={18} /></button>
                  </div>
                ))}
                {hasMoreHistory && <button onClick={() => loadHistory(false)} disabled={isLoadingHistory} className="w-full py-4 text-[#1E0F1C]/40 font-bold text-[10px] uppercase tracking-widest">{isLoadingHistory ? '...' : 'Afficher plus'}</button>}
              </div>
            )}
          </div>
        );

      case 'profile':
        return <ProfileForm profile={profile} onSave={(newProfile) => {setProfile(newProfile); setActiveTab('analyze');}} />;
      default:
        return null;
    }
  };

  return (
    <Layout activeTab={activeTab} onTabChange={(t) => {setActiveTab(t); setSelectedMealTime(null);}}>
      {showDisclaimer && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-[#1E0F1C]/80 backdrop-blur-xl">
          <div className="bg-white rounded-[2.5rem] max-w-sm w-full p-10 shadow-2xl space-y-8 animate-in zoom-in duration-500 border border-[#1E0F1C]/5">
            <div className="flex flex-col items-center text-center space-y-6">
              <div className="w-20 h-20 bg-[#FAE3DE] rounded-[2rem] flex items-center justify-center text-[#1E0F1C] rotate-6 border border-[#1E0F1C]/10 shadow-inner">
                <Sparkles size={40} className="animate-pulse" />
              </div>
              <div>
                <h3 className="text-3xl font-black text-[#1E0F1C] tracking-tighter">Bienvenue !</h3>
                <p className="text-slate-500 text-sm font-medium mt-2 leading-relaxed">Koul O'9ayas : votre coach nutritionnel intelligent pour une vie plus saine.</p>
              </div>
            </div>
            <div className="bg-[#FAE3DE]/50 border border-[#1E0F1C]/5 p-4 rounded-2xl flex gap-4 items-center">
              <ShieldAlert className="text-[#1E0F1C]/60 shrink-0" size={24} />
              <div className="text-[10px] text-[#1E0F1C]/80 font-bold leading-tight uppercase tracking-wider">Note: Cette analyse est informative. Consultez un médecin pour tout avis médical.</div>
            </div>
            <button onClick={acceptDisclaimer} className="w-full bg-[#1E0F1C] text-white font-black py-5 rounded-2xl shadow-xl shadow-[#1E0F1C]/20 flex items-center justify-center gap-3 active:scale-95 transition-all text-sm tracking-widest uppercase">Commencer</button>
          </div>
        </div>
      )}
      {isCameraOpen && <CameraView onCapture={processImage} onClose={() => setIsCameraOpen(false)} />}
      {renderContent()}
    </Layout>
  );
};

export default App;
