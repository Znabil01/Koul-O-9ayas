
import React from 'react';
import { UserProfile, HealthGoal } from '../types';
import { Save, UserCircle, MapPin } from 'lucide-react';

interface ProfileFormProps {
  profile: UserProfile;
  onSave: (profile: UserProfile) => void;
}

const COUNTRIES = [
  "Maroc", "Algérie", "Tunisie", "France", "Belgique", "Suisse", 
  "Espagne", "Canada", "Sénégal", "Côte d'Ivoire", "Autre"
];

const ProfileForm: React.FC<ProfileFormProps> = ({ profile, onSave }) => {
  const [formData, setFormData] = React.useState<UserProfile>(profile);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="bg-white rounded-3xl p-6 shadow-xl shadow-[#1E0F1C]/5 border border-[#1E0F1C]/5 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-[#FAE3DE] rounded-2xl text-[#1E0F1C] border border-[#1E0F1C]/10">
          <UserCircle size={28} />
        </div>
        <div>
          <h2 className="text-2xl font-black text-[#1E0F1C]">Votre Profil Santé</h2>
          <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.1em]">Optimisez votre suivi</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-[#1E0F1C]/40 uppercase tracking-widest ml-1">Âge</label>
            <input 
              type="number" 
              value={formData.age}
              onChange={e => setFormData({...formData, age: Number(e.target.value)})}
              className="w-full px-5 py-3 bg-[#FAE3DE]/30 border border-[#1E0F1C]/10 rounded-2xl focus:ring-2 focus:ring-[#1E0F1C] outline-none transition-all font-bold text-[#1E0F1C]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-[#1E0F1C]/40 uppercase tracking-widest ml-1">Sexe</label>
            <select 
              value={formData.gender}
              onChange={e => setFormData({...formData, gender: e.target.value as 'M' | 'F'})}
              className="w-full px-5 py-3 bg-[#FAE3DE]/30 border border-[#1E0F1C]/10 rounded-2xl focus:ring-2 focus:ring-[#1E0F1C] outline-none transition-all font-bold text-[#1E0F1C] appearance-none"
            >
              <option value="M">Homme</option>
              <option value="F">Femme</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-[#1E0F1C]/40 uppercase tracking-widest ml-1">Taille (cm)</label>
            <input 
              type="number" 
              value={formData.height}
              onChange={e => setFormData({...formData, height: Number(e.target.value)})}
              className="w-full px-5 py-3 bg-[#FAE3DE]/30 border border-[#1E0F1C]/10 rounded-2xl focus:ring-2 focus:ring-[#1E0F1C] outline-none transition-all font-bold text-[#1E0F1C]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-[#1E0F1C]/40 uppercase tracking-widest ml-1">Poids (kg)</label>
            <input 
              type="number" 
              value={formData.weight}
              onChange={e => setFormData({...formData, weight: Number(e.target.value)})}
              className="w-full px-5 py-3 bg-[#FAE3DE]/30 border border-[#1E0F1C]/10 rounded-2xl focus:ring-2 focus:ring-[#1E0F1C] outline-none transition-all font-bold text-[#1E0F1C]"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-[#1E0F1C]/40 uppercase tracking-widest ml-1">Objectif Santé</label>
          <select 
            value={formData.goal}
            onChange={e => setFormData({...formData, goal: e.target.value as HealthGoal})}
            className="w-full px-5 py-3 bg-[#FAE3DE]/30 border border-[#1E0F1C]/10 rounded-2xl focus:ring-2 focus:ring-[#1E0F1C] outline-none transition-all font-bold text-[#1E0F1C] appearance-none"
          >
            {Object.values(HealthGoal).map(goal => (
              <option key={goal} value={goal}>{goal}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-[#1E0F1C]/40 uppercase tracking-widest ml-1">Pays de résidence</label>
          <div className="relative">
            <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1E0F1C]" size={18} />
            <select 
              value={formData.country}
              onChange={e => setFormData({...formData, country: e.target.value})}
              className="w-full pl-12 pr-5 py-3 bg-[#FAE3DE]/30 border border-[#1E0F1C]/10 rounded-2xl focus:ring-2 focus:ring-[#1E0F1C] outline-none transition-all font-bold text-[#1E0F1C] appearance-none"
            >
              <option value="" disabled>Sélectionnez votre pays</option>
              {COUNTRIES.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[10px] font-black text-[#1E0F1C]/40 uppercase tracking-widest ml-1">Préférences Alimentaires</label>
          <textarea 
            value={formData.preferences}
            onChange={e => setFormData({...formData, preferences: e.target.value})}
            placeholder="Ex: sans gluten, végétarien, pas de produits laitiers..."
            className="w-full px-5 py-3 bg-[#FAE3DE]/30 border border-[#1E0F1C]/10 rounded-2xl focus:ring-2 focus:ring-[#1E0F1C] outline-none transition-all font-bold h-24 resize-none text-sm text-[#1E0F1C]"
          />
        </div>

        <button 
          type="submit"
          className="w-full bg-[#1E0F1C] text-white font-black py-4 rounded-2xl hover:bg-[#1E0F1C]/90 transition-all shadow-xl shadow-[#1E0F1C]/10 flex items-center justify-center gap-2 active:scale-95 uppercase tracking-widest text-xs"
        >
          <Save size={18} />
          Mettre à jour le profil
        </button>
      </form>
    </div>
  );
};

export default ProfileForm;
