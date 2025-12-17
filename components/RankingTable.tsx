import React, { useState, useMemo } from 'react';
import { Player, Gender, Category } from '../types';
import { Trophy, ChevronUp, ChevronDown, Filter } from 'lucide-react';

interface RankingTableProps {
  players: Player[];
}

const RankingTable: React.FC<RankingTableProps> = ({ players }) => {
  const [selectedGender, setSelectedGender] = useState<Gender>(Gender.MALE);
  const [selectedCategory, setSelectedCategory] = useState<Category>(Category.UNDER);
  const [selectedClass, setSelectedClass] = useState<number>(1);

  // Filter and sort players
  const filteredPlayers = useMemo(() => {
    return players
      .filter(p => 
        p.gender === selectedGender && 
        p.category === selectedCategory && 
        p.court_class === selectedClass
      )
      .sort((a, b) => b.points - a.points);
  }, [players, selectedGender, selectedCategory, selectedClass]);

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200">
      {/* Header Filters */}
      <div className="bg-atp-dark p-4 md:p-6">
        <h2 className="text-xl md:text-2xl font-bold text-white flex items-center mb-6">
          <Trophy className="mr-3 text-atp-yellow" size={24} />
          Ranking Oficial
        </h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
          {/* Gender Filter */}
          <div className="relative">
             <label className="text-[10px] md:text-xs text-atp-blue font-bold uppercase mb-1 block">Sexo</label>
             <div className="flex bg-white/10 rounded p-1">
               {(Object.values(Gender) as Gender[]).map((g) => (
                 <button
                   key={g}
                   onClick={() => setSelectedGender(g)}
                   className={`flex-1 text-xs md:text-sm font-medium py-2 rounded transition-colors ${
                     selectedGender === g ? 'bg-atp-blue text-white shadow' : 'text-gray-300 hover:text-white'
                   }`}
                 >
                   {g}
                 </button>
               ))}
             </div>
          </div>

          {/* Category Filter */}
           <div className="relative">
             <label className="text-[10px] md:text-xs text-atp-blue font-bold uppercase mb-1 block">Categoria</label>
             <div className="flex bg-white/10 rounded p-1">
               {(Object.values(Category) as Category[]).map((c) => (
                 <button
                   key={c}
                   onClick={() => setSelectedCategory(c)}
                   className={`flex-1 text-xs md:text-sm font-medium py-2 rounded transition-colors ${
                     selectedCategory === c ? 'bg-atp-blue text-white shadow' : 'text-gray-300 hover:text-white'
                   }`}
                 >
                   {c}
                 </button>
               ))}
             </div>
          </div>

          {/* Class Filter */}
          <div className="relative">
             <label className="text-[10px] md:text-xs text-atp-blue font-bold uppercase mb-1 block">Quadra (Classe)</label>
             <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(Number(e.target.value))}
                className="w-full bg-white text-atp-dark font-bold py-2 px-4 rounded text-sm focus:outline-none focus:ring-2 focus:ring-atp-yellow"
             >
               {Array.from({ length: 10 }, (_, i) => i + 1).map(num => (
                 <option key={num} value={num}>Quadra {num}</option>
               ))}
             </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[350px]">
          <thead>
            <tr className="bg-gray-100 text-gray-600 text-[10px] md:text-xs uppercase tracking-wider">
              <th className="p-3 md:p-4 font-bold border-b text-center w-12 md:w-16">Pos</th>
              <th className="p-3 md:p-4 font-bold border-b">Tenista</th>
              <th className="p-3 md:p-4 font-bold border-b hidden sm:table-cell">Idade</th>
              <th className="p-3 md:p-4 font-bold border-b text-right">Pontos</th>
              <th className="p-3 md:p-4 font-bold border-b text-center hidden md:table-cell">Mov</th>
            </tr>
          </thead>
          <tbody>
            {filteredPlayers.length > 0 ? (
              filteredPlayers.map((player, index) => (
                <tr 
                  key={player.id} 
                  className="hover:bg-blue-50 transition-colors border-b last:border-0 group"
                >
                  <td className="p-3 md:p-4 text-center font-black text-atp-dark text-base md:text-lg">
                    {index + 1}
                  </td>
                  <td className="p-3 md:p-4">
                    <div className="flex items-center">
                      <img 
                        src={player.avatar_url || 'https://picsum.photos/50/50'} 
                        alt={player.full_name} 
                        className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-gray-200 object-cover mr-2 md:mr-3 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-atp-dark text-sm md:text-base group-hover:text-atp-blue transition-colors truncate">
                          {player.full_name}
                        </div>
                        <div className="text-[10px] text-gray-500 sm:hidden truncate">
                           {player.forehand}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 md:p-4 text-gray-600 text-sm hidden sm:table-cell">
                    {new Date().getFullYear() - new Date(player.birth_date).getFullYear()} anos
                  </td>
                  <td className="p-3 md:p-4 text-right font-bold text-atp-dark text-sm md:text-base">
                    {player.points.toLocaleString()}
                  </td>
                  <td className="p-3 md:p-4 text-center hidden md:table-cell">
                    {/* Simulated Movement */}
                    {index % 3 === 0 ? (
                       <span className="text-green-600 flex justify-center items-center text-xs font-bold bg-green-100 rounded-full py-1 px-2 w-fit mx-auto">
                         <ChevronUp size={14} /> 1
                       </span>
                    ) : index % 3 === 1 ? (
                       <span className="text-gray-400 text-xs">-</span>
                    ) : (
                       <span className="text-red-500 flex justify-center items-center text-xs font-bold bg-red-100 rounded-full py-1 px-2 w-fit mx-auto">
                         <ChevronDown size={14} /> 1
                       </span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="p-8 text-center text-gray-500">
                  <div className="flex flex-col items-center">
                    <Filter size={48} className="mb-2 text-gray-300" />
                    <p>Nenhum tenista encontrado nesta categoria.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RankingTable;