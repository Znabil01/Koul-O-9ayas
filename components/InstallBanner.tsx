
import React, { useState, useEffect } from 'react';
import { Download, X, Share, PlusSquare } from 'lucide-react';

const InstallBanner: React.FC = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    // Détection iOS
    const isIosDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone;
    
    setIsIOS(isIosDevice);

    // Pour Android/Chrome
    const handleBeforeInstallPrompt = (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // N'afficher que si on n'est pas déjà en mode standalone
      if (!isStandalone) {
        setIsVisible(true);
      }
    };

    // Pour iOS : Afficher un message d'aide si pas déjà installé
    if (isIosDevice && !isStandalone) {
      // On l'affiche après un petit délai pour ne pas agresser l'utilisateur
      const timer = setTimeout(() => setIsVisible(true), 3000);
      return () => clearTimeout(timer);
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setIsVisible(false);
    }
    setDeferredPrompt(null);
  };

  if (!isVisible) return null;

  return (
    <div className="mx-4 mt-2 mb-4 animate-in slide-in-from-top-4 duration-500">
      <div className="bg-gradient-to-br from-[#1E0F1C] to-[#3a1d37] rounded-3xl p-5 shadow-2xl shadow-[#1E0F1C]/20 relative overflow-hidden border border-white/5">
        {/* Décoration de fond */}
        <div className="absolute -right-6 -top-6 w-32 h-32 bg-white/5 rounded-full blur-3xl"></div>
        
        <button 
          onClick={() => setIsVisible(false)}
          className="absolute top-3 right-3 p-1.5 text-white/40 hover:text-white transition-colors bg-white/5 rounded-full"
        >
          <X size={16} />
        </button>

        <div className="flex items-center gap-5">
          <div className="w-14 h-14 bg-white/10 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-inner shrink-0 border border-white/10">
            <img 
              src="https://cdn-icons-png.flaticon.com/512/2917/2917995.png" 
              alt="Logo" 
              className="w-9 h-9 brightness-200"
            />
          </div>
          
          <div className="flex-1 pr-6">
            <h4 className="text-white font-black text-base tracking-tight">Koul O'9ayas PWA</h4>
            <p className="text-white/60 text-[11px] leading-tight mt-1 font-medium">
              {isIOS 
                ? "Appuyez sur 'Partager' puis 'Sur l'écran d'accueil'" 
                : "Accédez à votre coach en un clic depuis votre écran d'accueil."}
            </p>
          </div>

          {!isIOS ? (
            <button 
              onClick={handleInstallClick}
              className="bg-[#FAE3DE] text-[#1E0F1C] px-5 py-2.5 rounded-2xl text-[10px] font-black shadow-lg shadow-black/20 active:scale-95 transition-all uppercase tracking-widest"
            >
              Installer
            </button>
          ) : (
            <div className="flex gap-2 items-center text-[#FAE3DE]">
              <div className="bg-white/10 p-2 rounded-xl border border-white/10"><Share size={18} /></div>
              <div className="bg-white/10 p-2 rounded-xl border border-white/10"><PlusSquare size={18} /></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default InstallBanner;
