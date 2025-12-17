
import React, { useState } from 'react';
import { Player, Match, Handedness } from '../types';
import { Swords, History, TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface HeadToHeadProps {
  players: Player[];
  matches: Match[];
}

const HeadToHead: React.FC<HeadToHeadProps> = ({ players, matches }) => {
  const [player1Id, setPlayer1Id] = useState<string>(players[0]?.id || '');
  const [player2Id, setPlayer2Id] = useState<string>(players[1]?.id || '');

  const player1 = players.find(p => p.id === player1Id);
  const player2 = players.find(p => p.id === player2Id);

  // Find matches between these two
  const headToHeadMatches = matches.filter(m => 
    (m.player_1_id === player1Id && m.player_2_id === player2Id) ||
    (m.player_1_id === player2Id && m.player_2_id === player1Id)
  );

  const p1Wins = headToHeadMatches.filter(m => m.winner_id === player1Id).length;
  const p2Wins = headToHeadMatches.filter(m => m.winner_id === player2Id).length;

  const chartData = [
    { name: player1?.full_name.split(' ')[0], value: p1Wins, color: '#002865' },
    { name: player2?.full_name.split(' ')[0], value: p2Wins, color: '#0091D2' },
  ];
  
  // Handle empty chart data to prevent Recharts errors
  const safeChartData = (p1Wins === 0 && p2Wins === 0) 
    ? [{ name: 'Sem Jogos', value: 1, color: '#e5e7eb' }] 
    : chartData;

  const StatRow = ({ label, val1, val2 }: { label: string, val1: string | number, val2: string | number }) => (
    <div className="flex justify-between items-center py-2 md:py-3 border-b border-gray-100 last:border-0 text-xs md:text-sm">
      <div className={`font-bold w-1/3 text-right ${val1 === val2 ? 'text-gray-600' : 'text-atp-dark'}`}>{val1}</div>
      <div className="text-gray-400 text-[10px] md:text-xs font-bold uppercase tracking-widest w-1/3 text-center px-1">{label}</div>
      <div className={`font-bold w-1/3 text-left ${val1 === val2 ? 'text-gray-600' : 'text-atp-blue'}`}>{val2}</div>
    </div>
  );

  return (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
      <div className="bg-atp-dark p-4 md:p-6 text-white">
        <h2 className="text-xl md:text-2xl font-bold flex items-center">
          <Swords className="mr-3 text-atp-yellow" />
          Confronto Direto
        </h2>
      </div>

      <div className="p-4 md:p-6">
        {/* Selectors */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8">
          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-2">Jogador A</label>
            <select 
              value={player1Id} 
              onChange={(e) => setPlayer1Id(e.target.value)}
              className="w-full p-2 md:p-3 text-sm border rounded bg-gray-50 focus:ring-2 focus:ring-atp-blue outline-none"
            >
              {players.map(p => <option key={p.id} value={p.id}>{p.full_name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-gray-500 mb-2">Jogador B</label>
            <select 
              value={player2Id} 
              onChange={(e) => setPlayer2Id(e.target.value)}
              className="w-full p-2 md:p-3 text-sm border rounded bg-gray-50 focus:ring-2 focus:ring-atp-blue outline-none"
            >
              {players.filter(p => p.id !== player1Id).map(p => <option key={p.id} value={p.id}>{p.full_name}</option>)}
            </select>
          </div>
        </div>

        {player1 && player2 && (
          <>
            {/* Visual Comparison */}
            <div className="flex flex-col md:flex-row items-center justify-center mb-8 bg-gray-50 rounded-xl p-6 relative overflow-hidden">
               {/* Background Decorative Line */}
               <div className="absolute top-0 bottom-0 left-1/2 w-px bg-gray-200 hidden md:block"></div>
               {/* Mobile Divider */}
               <div className="absolute left-0 right-0 top-1/2 h-px bg-gray-200 md:hidden z-0"></div>

               <div className="flex-1 text-center z-10 mb-6 md:mb-0 w-full md:w-auto">
                  <img src={player1.avatar_url} className="w-20 h-20 md:w-24 md:h-24 rounded-full mx-auto mb-3 border-4 border-atp-dark object-cover bg-white" alt="P1" />
                  <h3 className="font-bold text-lg md:text-xl text-atp-dark truncate px-2">{player1.full_name}</h3>
                  <div className="text-3xl md:text-4xl font-black mt-2 text-atp-dark">{p1Wins}</div>
                  <span className="text-xs uppercase text-gray-500 font-bold">Vitórias</span>
               </div>

               <div className="w-32 h-32 md:w-48 md:h-48 z-10 my-4 md:my-0 bg-white rounded-full p-2 shadow-sm md:shadow-none md:bg-transparent">
                 <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={safeChartData}
                        innerRadius={40}
                        outerRadius={60}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {safeChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                 </ResponsiveContainer>
               </div>

               <div className="flex-1 text-center z-10 mt-6 md:mt-0 w-full md:w-auto">
                  <img src={player2.avatar_url} className="w-20 h-20 md:w-24 md:h-24 rounded-full mx-auto mb-3 border-4 border-atp-blue object-cover bg-white" alt="P2" />
                  <h3 className="font-bold text-lg md:text-xl text-atp-blue truncate px-2">{player2.full_name}</h3>
                  <div className="text-3xl md:text-4xl font-black mt-2 text-atp-blue">{p2Wins}</div>
                  <span className="text-xs uppercase text-gray-500 font-bold">Vitórias</span>
               </div>
            </div>

            {/* Stats Table */}
            <div className="bg-white border rounded-lg p-3 md:p-4 mb-8">
               <h4 className="flex items-center text-xs md:text-sm font-bold uppercase text-gray-400 mb-4">
                 <TrendingUp size={16} className="mr-2" /> Estatísticas
               </h4>
               <StatRow label="Ranking" val1={player1.points} val2={player2.points} />
               <StatRow label="Altura" val1={player1.height_cm} val2={player2.height_cm} />
               <StatRow label="Idade" val1={new Date().getFullYear() - new Date(player1.birth_date).getFullYear()} val2={new Date().getFullYear() - new Date(player2.birth_date).getFullYear()} />
               {/* Fixed comparison: Using Handedness enum instead of literal string to fix type overlap error */}
               <StatRow label="Destro/Canhoto" val1={player1.forehand === Handedness.RIGHT ? 'D' : 'E'} val2={player2.forehand === Handedness.RIGHT ? 'D' : 'E'} />
               <StatRow label="Backhand" val1={player1.backhand} val2={player2.backhand} />
            </div>

            {/* Match History */}
            <div>
              <h4 className="flex items-center text-xs md:text-sm font-bold uppercase text-gray-400 mb-4">
                 <History size={16} className="mr-2" /> Histórico de Partidas
              </h4>
              <div className="space-y-3">
                {headToHeadMatches.length > 0 ? (
                  headToHeadMatches.map(match => (
                    <div key={match.id} className="bg-white border-l-4 border-l-atp-blue shadow-sm p-3 md:p-4 rounded-r-md flex flex-col sm:flex-row justify-between items-start sm:items-center">
                       <div className="mb-2 sm:mb-0">
                         <div className="text-[10px] md:text-xs text-gray-500 mb-1">{match.date} • {match.type === 'TOURNAMENT' ? match.tournament_name : 'Desafio'}</div>
                         <div className="font-bold text-gray-800 text-sm md:text-base">
                           {match.winner_id === player1Id ? player1.full_name : player2.full_name} venceu
                         </div>
                       </div>
                       <div className="font-mono font-bold text-sm md:text-lg text-atp-dark bg-gray-100 px-3 py-1 rounded w-full sm:w-auto text-center">
                         {match.score}
                       </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-gray-400 italic text-sm">Nenhum confronto direto registrado.</div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default HeadToHead;
