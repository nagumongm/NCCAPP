
import React, { useState, useMemo } from 'react';
import { Player } from '../types';
import { Search, ChevronRight, Users } from 'lucide-react';

interface PlayerListProps {
  players: Player[];
  onSelectPlayer: (player: Player) => void;
}

const PlayerList: React.FC<PlayerListProps> = ({ players, onSelectPlayer }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterClass, setFilterClass] = useState<number | 'ALL'>('ALL');

  const rankingMap = new Map();
  [...players]
    .sort((a, b) => b.points - a.points)
    .forEach((p, index) => rankingMap.set(p.id, index + 1));

  const filteredPlayers = useMemo(() => {
    return players
      .filter(p => {
        const matchesSearch = p.full_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             (p.club_title && p.club_title.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesClass = filterClass === 'ALL' || p.court_class === filterClass;
        return matchesSearch && matchesClass;
      })
      .sort((a, b) => a.full_name.localeCompare(b.full_name));
  }, [players, searchTerm, filterClass]);

  const classes = Array.from({ length: 10 }, (_, i) => i + 1);

  return (
    <div className="space-y-4 animate-fade-in w-full overflow-hidden">
      {/* HEADER SECTION: COMPACTA E RESPONSIVA */}
      <div className="bg-white rounded-[1.5rem] md:rounded-[2.5rem] shadow-md p-4 md:p-6 border border-gray-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-atp-dark text-white rounded-xl shadow-md">
              <Users size={20} className="md:w-6 md:h-6" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-black text-atp-dark uppercase italic leading-none">Tenistas Nippon</h2>
              <p className="text-atp-blue text-[8px] font-black uppercase tracking-[0.3em] mt-1">CATÁLOGO OFICIAL</p>
            </div>
          </div>

          <div className="flex items-stretch gap-2 flex-1 max-w-xl">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-atp-blue" size={16} />
              <input 
                type="text" 
                placeholder="Procurar atleta..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 focus:border-atp-blue/30 p-3 pl-10 rounded-xl outline-none font-bold text-sm text-atp-dark transition-all"
              />
            </div>
            <div className="bg-atp-dark text-white px-4 rounded-xl flex flex-col justify-center items-center min-w-[70px]">
               <span className="text-[8px] font-black uppercase tracking-tighter text-atp-blue">Total</span>
               <span className="text-lg font-black italic leading-none">{filteredPlayers.length}</span>
            </div>
          </div>
        </div>

        {/* DISCRETE COURT FILTERS: SCROLLABLE ON MOBILE */}
        <div className="border-t border-gray-50 mt-4 pt-4">
           <div className="flex items-center">
              <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest mr-3 hidden sm:block">Filtrar:</span>
              <div className="flex gap-1.5 overflow-x-auto pb-2 sm:pb-0 no-scrollbar">
                <button 
                  onClick={() => setFilterClass('ALL')}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${filterClass === 'ALL' ? 'bg-atp-blue text-white shadow-sm' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
                >
                  TODAS
                </button>
                {classes.map(num => (
                  <button 
                    key={num}
                    onClick={() => setFilterClass(num)}
                    className={`w-8 h-8 md:w-9 md:h-9 flex-shrink-0 flex items-center justify-center rounded-lg text-[10px] font-black transition-all ${filterClass === num ? 'bg-atp-dark text-white shadow-sm' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}
                  >
                    {num}
                  </button>
                ))}
              </div>
           </div>
        </div>
      </div>

      {/* TABLE SECTION: ADAPTIVE COLUMNS */}
      <div className="bg-white rounded-[1.5rem] md:rounded-[2.5rem] shadow-md overflow-hidden border border-gray-50">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 text-gray-400 text-[9px] uppercase font-black border-b border-gray-100">
                <th className="p-4 pl-6">Atleta</th>
                <th className="p-4 text-center hidden sm:table-cell">Sexo</th>
                <th className="p-4 text-center">Quadra</th>
                <th className="p-4 text-center hidden lg:table-cell">Ranking</th>
                <th className="p-4 text-center hidden md:table-cell">Categoria</th>
                <th className="p-4 text-right pr-6">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredPlayers.length > 0 ? (
                filteredPlayers.map((player) => (
                  <tr 
                    key={player.id} 
                    onClick={() => onSelectPlayer(player)}
                    className="hover:bg-atp-blue/5 transition-all cursor-pointer group"
                  >
                    <td className="p-3 pl-6">
                      <div className="flex items-center">
                        <img 
                          src={player.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(player.full_name)}&background=000033&color=fff`} 
                          className="w-10 h-10 md:w-11 md:h-11 rounded-lg object-cover border border-white shadow-sm mr-3 group-hover:scale-105 transition-transform" 
                        />
                        <div className="min-w-0">
                          <div className="font-black text-atp-dark text-xs md:text-sm uppercase italic group-hover:text-atp-blue transition-colors leading-tight truncate">
                            {player.full_name}
                          </div>
                          <div className="text-[8px] font-bold text-gray-400 uppercase tracking-tighter truncate">
                            {player.club_title || 'SEM TÍTULO'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-center hidden sm:table-cell">
                      <span className="text-[9px] font-black uppercase text-gray-500">
                        {player.gender === 'Masculino' ? 'M' : 'F'}
                      </span>
                    </td>
                    <td className="p-3 text-center">
                      <span className="bg-atp-dark text-white text-[8px] md:text-[9px] font-black px-2 py-1 md:px-3 md:py-1.5 rounded-lg italic whitespace-nowrap">
                        QUADRA {player.court_class}
                      </span>
                    </td>
                    <td className="p-3 text-center hidden lg:table-cell">
                        <span className="text-atp-blue font-black text-sm">#{rankingMap.get(player.id)}</span>
                    </td>
                    <td className="p-3 text-center hidden md:table-cell">
                      <span className="text-[9px] font-black text-atp-dark uppercase tracking-widest bg-gray-50 px-2 py-1 rounded">
                        {player.category}
                      </span>
                    </td>
                    <td className="p-3 text-right pr-6">
                      <button className="px-3 py-1.5 md:px-4 md:py-2 bg-atp-blue text-white rounded-lg text-[9px] font-black uppercase tracking-widest group-hover:bg-atp-dark transition-all flex items-center gap-1.5 ml-auto">
                        PERFIL <ChevronRight size={12} className="group-hover:translate-x-1 transition-transform" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-16 text-center">
                    <div className="opacity-20 flex flex-col items-center">
                      <Search size={32} className="mb-2" />
                      <p className="font-black uppercase italic text-xs tracking-widest">Nenhum atleta</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      <style>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
      `}</style>
    </div>
  );
};

export default PlayerList;
