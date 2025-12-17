
import React, { useState } from 'react';
import { Player, Handedness, BackhandType, UserRole } from '../types';
import { Share2, Volume2, ChevronRight, Activity, Info, Trophy, BarChart3, TrendingUp, History } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface PlayerProfileProps {
  player: Player;
  currentUserRole: UserRole;
  isOwnProfile: boolean;
  onSave: (updatedPlayer: Player) => void;
  allPlayers: Player[]; // Used for ranking context
}

const PlayerProfile: React.FC<PlayerProfileProps> = ({ player, currentUserRole, isOwnProfile, onSave, allPlayers }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'bio' | 'activity' | 'stats' | 'ranking'>('overview');

  // Calculate current rank
  const rank = allPlayers.sort((a, b) => b.points - a.points).findIndex(p => p.id === player.id) + 1;

  const DetailCard = ({ label, value, sub }: { label: string, value: string, sub?: string }) => (
    <div className="bg-white border-b border-gray-100 last:border-0 p-3 md:p-4 flex justify-between items-center hover:bg-atp-blue/5 transition-colors">
      <span className="text-atp-dark font-black uppercase text-[11px] md:text-[13px] tracking-tight">{label}</span>
      <div className="text-right">
        <span className="text-atp-dark font-bold text-xs md:text-sm">{value}</span>
        {sub && <span className="text-gray-400 text-[10px] ml-2 block md:inline">({sub})</span>}
      </div>
    </div>
  );

  const StatBox = ({ label, value, move }: { label: string, value: string | number, move?: string }) => (
    <div className="flex flex-col items-center justify-center p-3 md:p-4 border-r border-white/10 last:border-0 flex-1 min-w-[80px]">
      <div className="flex items-baseline gap-1">
        <span className="text-xl md:text-3xl font-black text-white italic">{value}</span>
        {move && <span className="text-atp-blue text-[8px] font-bold uppercase">{move}</span>}
      </div>
      <span className="text-[8px] md:text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1 text-center">{label}</span>
    </div>
  );

  return (
    <div className="max-w-[1200px] mx-auto animate-fade-in pb-20 w-full overflow-hidden">
      {/* ATP STYLE HEADER: RESPONSIVE PADDING & FONT SIZES */}
      <div className="bg-gradient-to-r from-atp-dark to-[#000044] p-6 md:p-12 relative overflow-hidden rounded-t-[2rem] md:rounded-t-[3rem]">
         <div className="absolute top-0 right-0 p-8 opacity-5"><Trophy size={150} className="text-white" /></div>
         
         <div className="relative z-10 flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-10">
            <div className="relative group flex-shrink-0">
               <img 
                 src={player.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(player.full_name)}&background=000033&color=fff`} 
                 className="w-32 h-32 md:w-56 md:h-56 rounded-2xl md:rounded-3xl object-cover border-2 md:border-4 border-white shadow-2xl bg-white" 
               />
               <div className="absolute -bottom-2 -right-2 md:-bottom-4 md:-right-4 bg-atp-blue text-white p-2 md:p-4 rounded-xl md:rounded-2xl shadow-xl">
                 <Volume2 size={16} className="md:w-6 md:h-6" />
               </div>
            </div>

            <div className="flex-1 text-center md:text-left pt-0 md:pt-4 w-full">
               <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                  <div className="bg-atp-yellow text-atp-dark px-2 py-0.5 text-[8px] md:text-[10px] font-black italic rounded transform -skew-x-12">ATP1 CLUB</div>
                  <Share2 className="text-atp-blue cursor-pointer hover:scale-110 transition-transform" size={16} />
               </div>
               <h1 className="text-3xl md:text-5xl lg:text-7xl font-black text-white uppercase italic leading-none tracking-tighter mb-4 md:mb-8 break-words">
                 {player.full_name}
               </h1>

               {/* TAB NAVIGATION: SCROLLABLE ON SMALL SCREENS */}
               <div className="flex overflow-x-auto no-scrollbar justify-start md:justify-start gap-1 border-b border-white/10 whitespace-nowrap">
                  {['overview', 'bio', 'activity', 'stats', 'ranking'].map((tab) => (
                    <button 
                      key={tab}
                      onClick={() => setActiveTab(tab as any)}
                      className={`px-4 md:px-6 py-2 md:py-3 text-[9px] md:text-[11px] font-black uppercase tracking-widest transition-all relative ${
                        activeTab === tab ? 'text-white' : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      {tab}
                      {activeTab === tab && <div className="absolute bottom-0 left-0 w-full h-1 bg-atp-blue"></div>}
                    </button>
                  ))}
               </div>
            </div>
         </div>
      </div>

      {/* CAREER STATS STRIP: SCROLLABLE MOBILE */}
      <div className="bg-[#000022] border-b border-white/5 flex overflow-x-auto no-scrollbar shadow-xl">
         <StatBox label="Rank" value={rank} move="-" />
         <StatBox label="Move" value="-" />
         <StatBox label="W-L" value="71-9" />
         <StatBox label="Titles" value="12" />
         <StatBox label="Points" value={player.points.toLocaleString()} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
         {/* LEFT COLUMN: DETAILS */}
         <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-[1.5rem] md:rounded-[2.5rem] shadow-lg overflow-hidden border border-gray-100">
               <div className="p-6 md:p-8 border-b border-gray-50 flex justify-between items-center">
                  <h3 className="text-xl md:text-2xl font-black text-atp-dark uppercase italic leading-none">Personal Details</h3>
                  <Info className="text-atp-blue" size={18} />
               </div>
               
               <div className="grid grid-cols-1 md:grid-cols-2">
                  <div className="border-r border-gray-50">
                    <DetailCard label="Age" value={`${new Date().getFullYear() - new Date(player.birth_date).getFullYear()}`} sub={new Date(player.birth_date).toLocaleDateString()} />
                    <DetailCard label="Weight" value={`${player.weight_kg}kg`} sub={`${Math.round(player.weight_kg * 2.204)} lbs`} />
                    <DetailCard label="Height" value={`${player.height_cm}cm`} sub={`${Math.floor(player.height_cm / 30.48)}'${Math.round((player.height_cm % 30.48) / 2.54)}"`} />
                    <DetailCard label="Pro" value={`${player.turned_pro || 2018}`} />
                  </div>
                  <div>
                    <DetailCard label="Country" value={player.country || "Brasil"} />
                    <DetailCard label="Birthplace" value={player.birthplace || "Mogi, SP"} />
                    <DetailCard label="Plays" value={`${player.forehand.split('-')[0]}, ${player.backhand.split(' ')[0]}`} />
                    <DetailCard label="Coach" value={player.coach || "Team Nippon"} />
                  </div>
               </div>
            </div>

            {/* TAB CONTENT: RANKING CHART */}
            {activeTab === 'ranking' && (
              <div className="bg-white rounded-[1.5rem] md:rounded-[2.5rem] p-6 md:p-10 shadow-lg border border-gray-100 animate-fade-in">
                 <div className="flex justify-between items-center mb-6 md:mb-10">
                    <h3 className="text-lg md:text-2xl font-black text-atp-dark uppercase italic flex items-center gap-3">
                      <TrendingUp className="text-atp-blue" size={20} /> History
                    </h3>
                    <select className="bg-gray-50 border rounded-lg px-2 py-1 text-[8px] md:text-xs font-bold uppercase outline-none">
                       <option>Career (All)</option>
                    </select>
                 </div>
                 <div className="h-[200px] md:h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                       <LineChart data={[
                         {year: 21, rank: 1300},
                         {year: 22, rank: 500},
                         {year: 23, rank: 150},
                         {year: 24, rank: 45},
                         {year: 25, rank: rank},
                       ]}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                          <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{fontSize: 10, fontWeight: 'bold'}} />
                          <YAxis reversed hide />
                          <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'}} />
                          <Line type="monotone" dataKey="rank" stroke="#00AFF0" strokeWidth={3} dot={{ r: 4, fill: '#00AFF0', strokeWidth: 1.5, stroke: '#fff' }} activeDot={{ r: 6 }} />
                       </LineChart>
                    </ResponsiveContainer>
                 </div>
              </div>
            )}
         </div>

         {/* RIGHT COLUMN: QUICK ACTIVITY - REDUCED SIZE */}
         <div className="space-y-6">
            <div className="bg-atp-dark rounded-[1.5rem] md:rounded-[2.5rem] p-6 text-white shadow-xl relative overflow-hidden">
               <h4 className="text-lg font-black uppercase italic mb-4 flex items-center gap-3">
                  <BarChart3 className="text-atp-blue" size={20} /> Record
               </h4>
               <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-[9px] font-black uppercase text-gray-400 mb-1">
                       <span>Win %</span>
                       <span className="text-white">81.5%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                       <div className="h-full bg-atp-blue" style={{width: '81.5%'}}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-[9px] font-black uppercase text-gray-400 mb-1">
                       <span>Titles</span>
                       <span className="text-white">12</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                       <div className="h-full bg-atp-yellow" style={{width: '65%'}}></div>
                    </div>
                  </div>
               </div>
            </div>

            <div className="bg-white rounded-[1.5rem] md:rounded-[2.5rem] p-6 shadow-lg border border-gray-100">
               <h4 className="text-base font-black text-atp-dark uppercase italic mb-4 flex items-center gap-3">
                  <History className="text-atp-blue" size={18} /> Results
               </h4>
               <div className="space-y-3">
                  {[1,2,3].map(i => (
                    <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-atp-blue/5 transition-colors cursor-pointer group">
                       <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                       <div className="flex-1 min-w-0">
                          <p className="text-[8px] font-bold text-gray-400 uppercase truncate">vs Djokovic</p>
                          <p className="text-[10px] font-black text-atp-dark uppercase italic group-hover:text-atp-blue truncate">6-4, 6-2</p>
                       </div>
                       <ChevronRight size={12} className="text-gray-300" />
                    </div>
                  ))}
               </div>
            </div>
         </div>
      </div>
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default PlayerProfile;
