
import React from 'react';
import { Salad, Activity, History, Settings, Heart, ChefHat } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange }) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAE3DE]">
      <header className="bg-[#1E0F1C] text-white p-4 shadow-lg sticky top-0 z-50">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-white/10 p-1.5 rounded-xl backdrop-blur-sm border border-white/10">
              <Salad className="text-white w-5 h-5" />
            </div>
            <h1 className="text-lg font-bold tracking-tight">Koul O'9ayas</h1>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 pb-24">
        {children}
        
        {/* Signature Footer */}
        <footer className="mt-8 mb-6 pt-6 border-t border-[#1E0F1C]/10 text-center space-y-2 opacity-60">
          <p className="text-[10px] font-black text-[#1E0F1C] uppercase tracking-[0.2em]">
            Koul O'9ayas v1.2
          </p>
          <div className="flex items-center justify-center gap-1.5 text-sm text-[#1E0F1C] font-bold">
            Propulsé par <span className="text-[#1E0F1C]">Digit4U</span>
          </div>
          <div className="flex items-center justify-center gap-1.5 text-xs text-[#1E0F1C] font-medium">
            <Heart size={12} className="text-rose-400 fill-rose-400" />
            <span>Fait avec passion au Maroc</span>
          </div>
        </footer>
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-[#1E0F1C]/5 px-4 py-3 flex justify-around items-center shadow-[0_-8px_30px_rgba(30,15,28,0.08)] z-50">
        <button 
          onClick={() => onTabChange('analyze')}
          className={`flex flex-col items-center gap-1 transition-all duration-300 min-w-[64px] ${activeTab === 'analyze' ? 'text-[#1E0F1C] scale-110 font-bold' : 'text-slate-400 hover:text-slate-500'}`}
        >
          <Activity size={22} />
          <span className="text-[9px] font-bold uppercase tracking-wider">Analyser</span>
        </button>
        <button 
          onClick={() => onTabChange('recommandations')}
          className={`flex flex-col items-center gap-1 transition-all duration-300 min-w-[64px] ${activeTab === 'recommandations' ? 'text-[#1E0F1C] scale-110 font-bold' : 'text-slate-400 hover:text-slate-500'}`}
        >
          <ChefHat size={22} />
          <span className="text-[9px] font-bold uppercase tracking-wider">Repas</span>
        </button>
        <button 
          onClick={() => onTabChange('history')}
          className={`flex flex-col items-center gap-1 transition-all duration-300 min-w-[64px] ${activeTab === 'history' ? 'text-[#1E0F1C] scale-110 font-bold' : 'text-slate-400 hover:text-slate-500'}`}
        >
          <History size={22} />
          <span className="text-[9px] font-bold uppercase tracking-wider">Journal</span>
        </button>
        <button 
          onClick={() => onTabChange('profile')}
          className={`flex flex-col items-center gap-1 transition-all duration-300 min-w-[64px] ${activeTab === 'profile' ? 'text-[#1E0F1C] scale-110 font-bold' : 'text-slate-400 hover:text-slate-500'}`}
        >
          <Settings size={22} />
          <span className="text-[9px] font-bold uppercase tracking-wider">Profil</span>
        </button>
      </nav>
    </div>
  );
};

export default Layout;
