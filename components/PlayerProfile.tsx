
import React, { useState } from 'react';
import { Player, Handedness, BackhandType, UserRole } from '../types';
import { Save, Lock, Mail, Ruler, Weight, Phone, CreditCard } from 'lucide-react';

interface PlayerProfileProps {
  player: Player;
  currentUserRole: UserRole;
  isOwnProfile: boolean;
  onSave: (updatedPlayer: Player) => void;
}

const PlayerProfile: React.FC<PlayerProfileProps> = ({ player, currentUserRole, isOwnProfile, onSave }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState<Player>(player);

  const canEdit = currentUserRole === UserRole.ADMIN || (currentUserRole === UserRole.USER && isOwnProfile);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '').substring(0, 11);
    let formatted = '';
    if (numbers.length > 0) {
      formatted += numbers.substring(0, 2);
      if (numbers.length > 2) {
        formatted += ' - ' + numbers.substring(2, 7);
      }
      if (numbers.length > 7) {
        formatted += '-' + numbers.substring(7, 11);
      }
    }
    return formatted;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    setIsEditing(false);
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
      <div className="bg-atp-dark h-24 md:h-32 relative w-full">
      </div>
      
      <div className="px-4 md:px-8 pb-8">
        <div className="relative flex flex-col md:flex-row justify-between items-start md:items-end -mt-10 md:-mt-12 mb-6">
          <img 
            src={formData.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.full_name)}&background=000033&color=fff`} 
            alt="Profile" 
            className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-white shadow-md object-cover bg-gray-200 z-10"
          />
          {canEdit && !isEditing && (
            <button 
              onClick={() => setIsEditing(true)}
              className="mt-4 md:mt-0 bg-atp-yellow text-atp-dark font-bold py-2 px-6 rounded-full hover:bg-yellow-300 transition-colors shadow-sm text-xs md:text-sm uppercase tracking-wide self-end md:self-auto"
            >
              Editar Perfil
            </button>
          )}
        </div>

        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-black text-atp-dark mb-1">{formData.full_name}</h1>
          <div className="flex flex-wrap items-center text-gray-500 text-xs md:text-sm font-medium">
             <span className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded mr-2 mb-2 md:mb-0 uppercase font-bold">Quadra {formData.court_class}</span>
             <span className="mr-2 mb-2 md:mb-0 hidden md:inline">•</span>
             <span className="mb-2 md:mb-0 font-bold uppercase">{formData.category}</span>
          </div>
        </div>

        {isEditing ? (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
             <div className="col-span-1 md:col-span-2 bg-blue-50 p-4 rounded text-xs md:text-sm text-blue-800 border border-blue-100 mb-2 font-bold uppercase italic">
               Atualizando Informações do Tenista Nippon
             </div>

             <div>
               <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Nome Completo</label>
               <input 
                 type="text" 
                 name="full_name"
                 value={formData.full_name} 
                 onChange={handleInputChange}
                 disabled={currentUserRole !== UserRole.ADMIN} 
                 className={`w-full p-2 border rounded text-sm ${currentUserRole !== UserRole.ADMIN ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''}`}
               />
             </div>

             <div>
               <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Nº Título do Clube</label>
               <div className="relative">
                 <CreditCard className="absolute left-3 top-2.5 text-gray-400" size={16} />
                 <input 
                   type="text" 
                   name="club_title"
                   value={formData.club_title || ''} 
                   onChange={handleInputChange}
                   className="w-full pl-10 p-2 border rounded text-sm focus:ring-2 focus:ring-atp-blue outline-none"
                   placeholder="9999-00"
                 />
               </div>
             </div>

             <div>
               <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Celular</label>
               <div className="relative">
                 <Phone className="absolute left-3 top-2.5 text-gray-400" size={16} />
                 <input 
                   type="text" 
                   name="phone"
                   value={formData.phone || ''} 
                   onChange={(e) => setFormData({...formData, phone: formatPhone(e.target.value)})}
                   className="w-full pl-10 p-2 border rounded text-sm focus:ring-2 focus:ring-atp-blue outline-none"
                   placeholder="11 - 99999-9999"
                 />
               </div>
             </div>

             <div>
               <label className="block text-xs font-bold uppercase text-gray-500 mb-1">E-mail</label>
               <div className="relative">
                 <Mail className="absolute left-3 top-2.5 text-gray-400" size={16} />
                 <input 
                   type="email" 
                   name="email"
                   value={formData.email} 
                   onChange={handleInputChange}
                   className="w-full pl-10 p-2 border rounded text-sm focus:ring-2 focus:ring-atp-blue outline-none"
                 />
               </div>
             </div>

             <div>
               <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Altura (cm)</label>
               <div className="relative">
                 <Ruler className="absolute left-3 top-2.5 text-gray-400" size={16} />
                 <input 
                   type="number" 
                   name="height_cm"
                   value={formData.height_cm} 
                   onChange={handleInputChange}
                   className="w-full pl-10 p-2 border rounded text-sm focus:ring-2 focus:ring-atp-blue outline-none"
                 />
               </div>
             </div>

             <div>
               <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Peso (kg)</label>
               <div className="relative">
                 <Weight className="absolute left-3 top-2.5 text-gray-400" size={16} />
                 <input 
                   type="number" 
                   name="weight_kg"
                   value={formData.weight_kg} 
                   onChange={handleInputChange}
                   className="w-full pl-10 p-2 border rounded text-sm focus:ring-2 focus:ring-atp-blue outline-none"
                 />
               </div>
             </div>

             <div>
               <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Forehand</label>
               <select name="forehand" value={formData.forehand} onChange={handleInputChange} className="w-full p-2 border rounded text-sm">
                 {Object.values(Handedness).map(v => <option key={v} value={v}>{v}</option>)}
               </select>
             </div>

             <div>
               <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Backhand</label>
               <select name="backhand" value={formData.backhand} onChange={handleInputChange} className="w-full p-2 border rounded text-sm">
                 {Object.values(BackhandType).map(v => <option key={v} value={v}>{v}</option>)}
               </select>
             </div>

             <div className="col-span-1 md:col-span-2 flex justify-end gap-3 mt-4 md:mt-6">
               <button 
                 type="button" 
                 onClick={() => {
                   setFormData(player);
                   setIsEditing(false);
                 }}
                 className="px-6 py-2 rounded text-gray-600 font-bold hover:bg-gray-100 text-sm uppercase"
               >
                 Cancelar
               </button>
               <button 
                 type="submit" 
                 className="bg-atp-blue text-white px-8 py-2 rounded font-bold shadow hover:bg-blue-600 flex items-center text-sm uppercase"
               >
                 <Save size={18} className="mr-2" /> Salvar
               </button>
             </div>
          </form>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-y-6 md:gap-x-12">
            <InfoItem label="Idade" value={`${new Date().getFullYear() - new Date(formData.birth_date).getFullYear()} anos`} />
            <InfoItem label="Nº Título do Clube" value={formData.club_title || 'Não informado'} highlight />
            <InfoItem label="Celular" value={formData.phone || 'Não informado'} />
            <InfoItem label="Mão Dominante" value={formData.forehand} />
            <InfoItem label="Altura" value={`${formData.height_cm} cm`} />
            <InfoItem label="Backhand" value={formData.backhand} />
            <InfoItem label="Peso" value={`${formData.weight_kg} kg`} />
            <InfoItem label="Pontuação Ranking" value={formData.points.toLocaleString()} highlight />
          </div>
        )}
      </div>
    </div>
  );
};

const InfoItem = ({ label, value, highlight = false }: { label: string, value: string, highlight?: boolean }) => (
  <div className="flex flex-col">
    <span className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">{label}</span>
    <span className={`text-lg font-medium ${highlight ? 'text-atp-blue font-black text-xl italic' : 'text-gray-800 font-bold'}`}>{value}</span>
  </div>
);

export default PlayerProfile;
