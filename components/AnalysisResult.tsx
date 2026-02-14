
import React from 'react';
import { AnalysisResponse, HealthGoal } from '../types';
import { CheckCircle2, AlertTriangle, Lightbulb, ChefHat, Activity, Heart, Zap, Info } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface AnalysisResultProps {
  analysis: AnalysisResponse;
  goal: HealthGoal;
}

const AnalysisResult: React.FC<AnalysisResultProps> = ({ analysis, goal }) => {
  const chartData = [
    { name: 'Prot.', value: analysis.nutrients.protein, color: '#10b981' },
    { name: 'Gluc.', value: analysis.nutrients.carbs, color: '#f59e0b' },
    { name: 'Lip.', value: analysis.nutrients.fat, color: '#ef4444' },
  ];

  const getScoreColor = (score: number) => {
    if (score >= 8) return 'text-emerald-500 bg-emerald-50 border-emerald-200';
    if (score >= 5) return 'text-amber-500 bg-amber-50 border-amber-200';
    return 'text-rose-500 bg-rose-50 border-rose-200';
  };

  const getIGColor = (ig: string) => {
    switch (ig) {
      case 'Low': return 'text-emerald-600 bg-emerald-100';
      case 'Medium': return 'text-amber-600 bg-amber-100';
      case 'High': return 'text-rose-600 bg-rose-100';
      default: return 'text-slate-600 bg-slate-100';
    }
  };

  return (
    <div className="space-y-4 animate-in fade-in zoom-in duration-500 pb-6">
      <div className="bg-white rounded-[2.5rem] p-6 shadow-xl shadow-[#1E0F1C]/5 border border-[#1E0F1C]/5">
        {/* Main Header Score */}
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-4">
            <div className={`w-18 h-18 rounded-[1.5rem] flex flex-col items-center justify-center border-2 ${getScoreColor(analysis.healthScore)} shadow-inner p-3`}>
              <span className="text-3xl font-black leading-none">{analysis.healthScore}</span>
              <span className="text-[9px] uppercase font-bold tracking-widest opacity-60">/ 10</span>
            </div>
            <div>
              <h3 className="font-black text-xl text-[#1E0F1C]">Score Nutritionnel</h3>
              <p className="text-[#1E0F1C]/40 text-[10px] font-black uppercase tracking-wider flex items-center gap-1 mt-0.5">
                <Info size={10} /> Portion: {analysis.nutrients.servingSize}
              </p>
            </div>
          </div>
          <div className="bg-[#FAE3DE] px-3 py-1.5 rounded-full text-[9px] font-black text-[#1E0F1C] border border-[#1E0F1C]/10 flex items-center gap-1.5 shrink-0 uppercase tracking-wider">
            <Activity size={10} />
            {goal}
          </div>
        </div>

        {/* Essential Macros Grid */}
        <div className="grid grid-cols-4 gap-2.5 mb-6">
          <div className="bg-slate-50 p-2.5 rounded-2xl text-center border border-slate-100">
            <p className="text-[8px] text-slate-400 font-black uppercase tracking-widest mb-1">Calories</p>
            <p className="text-lg font-black text-[#1E0F1C]">{analysis.nutrients.calories}</p>
          </div>
          <div className="bg-emerald-50/50 p-2.5 rounded-2xl text-center border border-emerald-100">
            <p className="text-[8px] text-emerald-400 font-black uppercase tracking-widest mb-1">Prot.</p>
            <p className="text-lg font-black text-emerald-600">{analysis.nutrients.protein}g</p>
          </div>
          <div className="bg-amber-50/50 p-2.5 rounded-2xl text-center border border-amber-100">
            <p className="text-[8px] text-amber-400 font-black uppercase tracking-widest mb-1">Gluc.</p>
            <p className="text-lg font-black text-amber-600">{analysis.nutrients.carbs}g</p>
          </div>
          <div className="bg-rose-50/50 p-2.5 rounded-2xl text-center border border-rose-100">
            <p className="text-[8px] text-rose-400 font-black uppercase tracking-widest mb-1">Lipid.</p>
            <p className="text-lg font-black text-rose-600">{analysis.nutrients.fat}g</p>
          </div>
        </div>

        {/* Detailed Chart */}
        <div className="h-40 mb-6 bg-slate-50/30 rounded-2xl p-4 border border-slate-50">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ left: -15, right: 10 }}>
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#1E0F1C', fontSize: 10, fontWeight: '900', opacity: 0.5}} />
              <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '12px', border: 'none', fontSize: '10px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)'}} />
              <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={20}>
                {chartData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Culture & Advice */}
        <div className="space-y-3">
          <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 flex gap-3.5">
            <div className="bg-white p-2 rounded-xl h-fit shadow-sm"><ChefHat className="text-blue-500" size={20} /></div>
            <div>
              <p className="text-[10px] font-black text-blue-800 uppercase tracking-[0.2em] mb-1.5">Analyse Digit4U</p>
              <div className="flex flex-wrap gap-1.5">
                {analysis.visualAnalysis.map((item, idx) => (
                  <span key={idx} className="bg-white/80 px-2 py-0.5 rounded-lg border border-blue-100 text-[10px] text-blue-700 font-bold">{item}</span>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-[#FAE3DE]/40 p-4 rounded-2xl border border-[#1E0F1C]/5 flex gap-3.5 shadow-sm">
            <div className="bg-white p-2 rounded-xl h-fit shadow-sm"><Lightbulb className="text-[#1E0F1C]" size={20} /></div>
            <div className="text-[12px] text-[#1E0F1C] leading-relaxed">
              <span className="font-black uppercase text-[10px] block mb-1 text-[#1E0F1C]/60 tracking-widest">Le Conseil Expert</span>
              <p className="font-medium">{analysis.alternative}</p>
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-100 italic text-slate-400 text-[11px] text-center leading-relaxed">
          "{analysis.explanation}"
        </div>
      </div>
    </div>
  );
};

export default AnalysisResult;
