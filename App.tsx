
import React, { useState, useEffect, useMemo } from 'react';
import Layout from './components/Layout';
import RankingTable from './components/RankingTable';
import HeadToHead from './components/HeadToHead';
import PlayerProfile from './components/PlayerProfile';
import PlayerList from './components/PlayerList';
import TournamentRegistration from './components/TournamentRegistration';
import { Player, UserRole, Match, Tournament, Gender, Handedness, BackhandType, Category, Registration } from './types';
import { 
  Users, Trophy, Swords, Trash2, Edit, Plus, ArrowLeft, Save, 
  Search, Loader2, Newspaper, ChevronRight, X, 
  User, Info, Hash, Clock, Calendar, CheckCircle2
} from 'lucide-react';
import { supabase } from './lib/supabaseClient';

const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

const MOCK_ADMIN: Player = {
  id: '00000000-0000-0000-0000-000000000000',
  email: 'admin@nippon.com',
  full_name: 'Administrador Nippon',
  role: UserRole.ADMIN,
  gender: Gender.MALE,
  birth_date: '1980-01-01',
  height_cm: 180,
  weight_kg: 80,
  forehand: Handedness.RIGHT,
  backhand: BackhandType.TWO_HANDED,
  court_class: 1,
  points: 5000,
  avatar_url: 'https://ui-avatars.com/api/?name=Admin+Nippon&background=000033&color=fff',
  category: Category.UNDER,
  phone: '11 - 99999-9999',
  is_active: true,
  club_title: '0000-00'
};

const App: React.FC = () => {
  const [players, setPlayers] = useState<Player[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [user, setUser] = useState<Player | null>(MOCK_ADMIN);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard');
  const [adminView, setAdminView] = useState<'MENU' | 'PLAYERS' | 'CHALLENGES' | 'TOURNAMENTS' | 'NEWS'>('MENU');
  
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [editingTournament, setEditingTournament] = useState<Partial<Tournament> | null>(null);
  const [selectedChallengeSession, setSelectedChallengeSession] = useState<Tournament | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setIsLoading(true);
    try {
      const { data: profilesData } = await supabase.from('profiles').select('*');
      if (profilesData) setPlayers(profilesData as Player[]);
      
      const { data: tourData } = await supabase.from('tournaments').select('*').order('created_at', { ascending: false });
      if (tourData) setTournaments(tourData as Tournament[]);

      const { data: matchesData } = await supabase.from('matches').select('*').order('date', { ascending: false });
      if (matchesData) setMatches(matchesData as Match[]);

      const { data: regData } = await supabase.from('registrations').select('*').order('created_at', { ascending: false });
      if (regData) setRegistrations(regData as Registration[]);
    } catch (err) {
      console.error("Erro ao carregar dados:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNavigate = (view: string) => {
    setCurrentView(view);
    setSelectedPlayer(null);
    setAdminView('MENU');
    setEditingPlayer(null);
    setEditingTournament(null);
    setSelectedChallengeSession(null);
  };

  const savePlayerToSupabase = async (playerData: Player) => {
    setIsSaving(true);
    try {
      const { error } = await supabase.from('profiles').upsert({ ...playerData, is_active: playerData.is_active ?? true });
      if (error) throw error;
      await fetchAllData();
      setEditingPlayer(null);
      return true;
    } catch (err: any) {
      alert("Erro ao salvar: " + err.message);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const saveTournamentToSupabase = async (tourData: Partial<Tournament>) => {
    setIsSaving(true);
    try {
      const { error } = await supabase.from('tournaments').upsert({
        ...tourData,
        id: tourData.id || generateId(),
        created_at: tourData.created_at || new Date().toISOString()
      });
      if (error) throw error;
      await fetchAllData();
      setEditingTournament(null);
      return true;
    } catch (err: any) {
      alert("Erro ao salvar: " + err.message);
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const challengeSessions = useMemo(() => {
    return tournaments.filter(t => t.name.toUpperCase().includes('DESAFIO'));
  }, [tournaments]);

  const regularTournaments = useMemo(() => {
    return tournaments.filter(t => !t.name.toUpperCase().includes('DESAFIO'));
  }, [tournaments]);

  return (
    <Layout currentUser={user} currentView={currentView} onNavigate={handleNavigate} onLogout={() => alert('Saindo...')}>
      
      {isLoading && (
        <div className="flex items-center justify-center p-20">
          <Loader2 className="animate-spin text-atp-blue" size={48} />
        </div>
      )}

      {!isLoading && (
        <>
          {currentView === 'dashboard' && <RankingTable players={players.filter(p => p.is_active !== false)} />}

          {currentView === 'players_list' && !selectedPlayer && (
            <PlayerList players={players.filter(p => p.is_active !== false)} onSelectPlayer={(p) => setSelectedPlayer(p)} />
          )}

          {selectedPlayer && (
            <div>
              <button onClick={() => setSelectedPlayer(null)} className="mb-6 flex items-center gap-2 text-atp-dark font-black uppercase text-[10px] tracking-widest hover:text-atp-blue transition-colors">
                <ArrowLeft size={16} /> Voltar para Lista
              </button>
              <PlayerProfile player={selectedPlayer} currentUserRole={user!.role} isOwnProfile={selectedPlayer.id === user?.id} onSave={savePlayerToSupabase} allPlayers={players} />
            </div>
          )}

          {currentView === 'admin_players' && (
            <div className="animate-fade-in max-w-6xl mx-auto space-y-6">
               {/* MODAL/FORMULÁRIO DE EDIÇÃO DE TENISTA (PRIORIDADE) */}
               {editingPlayer ? (
                 <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden animate-fade-in mb-20">
                    <div className="bg-atp-dark p-8 flex justify-between items-center text-white">
                       <div className="flex items-center gap-4">
                          <button onClick={() => setEditingPlayer(null)} className="p-2 hover:bg-white/10 rounded-xl transition-all"><ArrowLeft/></button>
                          <h2 className="text-2xl font-black uppercase italic">Ficha do Atleta</h2>
                       </div>
                    </div>
                    <div className="p-8 md:p-12 space-y-8">
                       <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                          <div className="space-y-1">
                             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Nome Completo</label>
                             <input type="text" value={editingPlayer.full_name} onChange={e => setEditingPlayer({...editingPlayer, full_name: e.target.value})} className="w-full bg-gray-50 border-none rounded-xl p-4 font-bold outline-none focus:ring-2 focus:ring-atp-blue" />
                          </div>
                          <div className="space-y-1">
                             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Título Clube</label>
                             <input type="text" value={editingPlayer.club_title || ''} onChange={e => setEditingPlayer({...editingPlayer, club_title: e.target.value})} className="w-full bg-gray-50 border-none rounded-xl p-4 font-bold outline-none focus:ring-2 focus:ring-atp-blue" placeholder="0000-00" />
                          </div>
                          <div className="space-y-1">
                             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Classe (Quadra)</label>
                             <input type="number" value={editingPlayer.court_class} onChange={e => setEditingPlayer({...editingPlayer, court_class: Number(e.target.value)})} className="w-full bg-gray-50 border-none rounded-xl p-4 font-bold outline-none focus:ring-2 focus:ring-atp-blue" />
                          </div>
                          <div className="space-y-1">
                             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Pontuação Ranking</label>
                             <input type="number" value={editingPlayer.points} onChange={e => setEditingPlayer({...editingPlayer, points: Number(e.target.value)})} className="w-full bg-gray-50 border-none rounded-xl p-4 font-bold outline-none focus:ring-2 focus:ring-atp-blue" />
                          </div>
                          <div className="space-y-1">
                             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Data Nascimento</label>
                             <input type="date" value={editingPlayer.birth_date} onChange={e => setEditingPlayer({...editingPlayer, birth_date: e.target.value})} className="w-full bg-gray-50 border-none rounded-xl p-4 font-bold outline-none focus:ring-2 focus:ring-atp-blue" />
                          </div>
                          <div className="space-y-1">
                             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Categoria</label>
                             <select value={editingPlayer.category} onChange={e => setEditingPlayer({...editingPlayer, category: e.target.value as Category})} className="w-full bg-gray-50 border-none rounded-xl p-4 font-bold outline-none focus:ring-2 focus:ring-atp-blue">
                                <option value="UNDER">UNDER (&lt; 59 anos)</option>
                                <option value="SENIOR">SENIOR (&gt;= 59 anos)</option>
                             </select>
                          </div>
                       </div>
                       <div className="flex gap-4 pt-6">
                          <button onClick={() => setEditingPlayer(null)} className="flex-1 py-5 bg-gray-100 text-gray-500 rounded-2xl font-black uppercase text-xs tracking-widest">Cancelar</button>
                          <button onClick={() => savePlayerToSupabase(editingPlayer)} disabled={isSaving} className="flex-[2] py-5 bg-atp-blue text-white rounded-2xl font-black uppercase text-xs tracking-[0.3em] shadow-xl hover:bg-atp-dark flex items-center justify-center gap-3 transition-all">
                             {isSaving ? <Loader2 className="animate-spin" size={18}/> : <><Save size={18}/> Salvar Tenista</>}
                          </button>
                       </div>
                    </div>
                 </div>
               ) : editingTournament ? (
                 <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden animate-fade-in mb-20">
                    <div className="bg-red-500 p-8 flex justify-between items-center text-white">
                       <div className="flex items-center gap-4">
                          <button onClick={() => setEditingTournament(null)} className="p-2 hover:bg-white/10 rounded-xl transition-all"><ArrowLeft/></button>
                          <h2 className="text-2xl font-black uppercase italic">Configurar Temporada</h2>
                       </div>
                    </div>
                    <div className="p-8 md:p-12 space-y-8">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div className="space-y-1">
                             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Nome do Desafio</label>
                             <input type="text" value={editingTournament.name || ''} onChange={e => setEditingTournament({...editingTournament, name: e.target.value})} className="w-full bg-gray-50 border-none rounded-xl p-4 font-bold outline-none focus:ring-2 focus:ring-red-500" placeholder="Ex: DESAFIO 1T2026" />
                          </div>
                          <div className="space-y-1">
                             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Status das Inscrições</label>
                             <select value={editingTournament.status} onChange={e => setEditingTournament({...editingTournament, status: e.target.value as any})} className="w-full bg-gray-50 border-none rounded-xl p-4 font-bold outline-none focus:ring-2 focus:ring-red-500">
                                <option value="ABERTA">ABERTA (Aparece no menu Inscrições)</option>
                                <option value="ENCERRADA">ENCERRADA</option>
                             </select>
                          </div>
                          <div className="space-y-1">
                             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Data Início</label>
                             <input type="date" value={editingTournament.start_date || ''} onChange={e => setEditingTournament({...editingTournament, start_date: e.target.value})} className="w-full bg-gray-50 border-none rounded-xl p-4 font-bold outline-none focus:ring-2 focus:ring-red-500" />
                          </div>
                          <div className="space-y-1">
                             <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Fim das Inscrições</label>
                             <input type="date" value={editingTournament.registration_end_date || ''} onChange={e => setEditingTournament({...editingTournament, registration_end_date: e.target.value})} className="w-full bg-gray-50 border-none rounded-xl p-4 font-bold outline-none focus:ring-2 focus:ring-red-500" />
                          </div>
                       </div>
                       <div className="flex gap-4 pt-6">
                          <button onClick={() => setEditingTournament(null)} className="flex-1 py-5 bg-gray-100 text-gray-500 rounded-2xl font-black uppercase text-xs tracking-widest">Descartar</button>
                          <button onClick={() => saveTournamentToSupabase(editingTournament)} disabled={isSaving} className="flex-[2] py-5 bg-red-500 text-white rounded-2xl font-black uppercase text-xs tracking-[0.3em] shadow-xl hover:bg-atp-dark flex items-center justify-center gap-3 transition-all">
                             {isSaving ? <Loader2 className="animate-spin" size={18}/> : <><Save size={18}/> Salvar Temporada</>}
                          </button>
                       </div>
                    </div>
                 </div>
               ) : adminView === 'MENU' ? (
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                    <button onClick={() => setAdminView('PLAYERS')} className="group bg-white p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all border border-gray-100 flex items-center gap-6">
                       <div className="w-20 h-20 rounded-[1.8rem] bg-atp-blue text-white shadow-lg flex items-center justify-center group-hover:scale-105 transition-transform"><Users size={32} /></div>
                       <div className="text-left">
                          <h3 className="text-2xl font-black text-atp-dark uppercase italic leading-none mb-1">Tenistas</h3>
                          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Base de Dados e Perfis</p>
                       </div>
                    </button>
                    <button onClick={() => setAdminView('CHALLENGES')} className="group bg-white p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all border border-gray-100 flex items-center gap-6">
                       <div className="w-20 h-20 rounded-[1.8rem] bg-red-500 text-white shadow-lg flex items-center justify-center group-hover:scale-105 transition-transform"><Swords size={32} /></div>
                       <div className="text-left">
                          <h3 className="text-2xl font-black text-atp-dark uppercase italic leading-none mb-1">Desafios</h3>
                          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Temporadas e Inscritos</p>
                       </div>
                    </button>
                    <button onClick={() => setAdminView('TOURNAMENTS')} className="group bg-white p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all border border-gray-100 flex items-center gap-6">
                       <div className="w-20 h-20 rounded-[1.8rem] bg-atp-dark text-white shadow-lg flex items-center justify-center group-hover:scale-105 transition-transform"><Trophy size={32} /></div>
                       <div className="text-left">
                          <h3 className="text-2xl font-black text-atp-dark uppercase italic leading-none mb-1">Torneios</h3>
                          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Gestão de Mata-Mata</p>
                       </div>
                    </button>
                    <button onClick={() => setAdminView('NEWS')} className="group bg-white p-8 rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all border border-gray-100 flex items-center gap-6">
                       <div className="w-20 h-20 rounded-[1.8rem] bg-atp-yellow text-atp-dark shadow-lg flex items-center justify-center group-hover:scale-105 transition-transform"><Newspaper size={32} /></div>
                       <div className="text-left">
                          <h3 className="text-2xl font-black text-atp-dark uppercase italic leading-none mb-1">Notícias</h3>
                          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Comunicados NCC</p>
                       </div>
                    </button>
                 </div>
               ) : null}

               {/* VIEW: CHALLENGES LIST */}
               {adminView === 'CHALLENGES' && !editingTournament && (
                 <div className="space-y-8 animate-fade-in">
                    {!selectedChallengeSession ? (
                      <>
                        <div className="flex items-center justify-between bg-white p-6 rounded-[2rem] shadow-sm border border-gray-50">
                           <div className="flex items-center gap-4">
                              <button onClick={() => setAdminView('MENU')} className="p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all"><ArrowLeft size={20}/></button>
                              <h2 className="text-xl font-black text-atp-dark uppercase italic">Temporadas de Desafio</h2>
                           </div>
                           <button 
                             onClick={() => setEditingTournament({ name: 'DESAFIO 1T' + new Date().getFullYear(), status: 'ABERTA', type: 'SIMPLES', start_date: new Date().toISOString().split('T')[0], registration_end_date: new Date().toISOString().split('T')[0] })}
                             className="bg-red-500 text-white font-black py-3 px-6 rounded-xl shadow-lg flex items-center text-xs uppercase tracking-widest hover:bg-atp-dark transition-all"
                           >
                              <Plus size={18} className="mr-2" /> Criar Novo Desafio
                           </button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                           {challengeSessions.map(session => {
                             const sessionRegs = registrations.filter(r => r.tournament_id === session.id);
                             return (
                               <button key={session.id} onClick={() => setSelectedChallengeSession(session)} className="bg-white p-8 rounded-[2.5rem] shadow-lg border-l-[12px] border-red-500 text-left hover:-translate-y-1 transition-all group">
                                  <div className="flex justify-between items-start mb-4">
                                     <span className={`text-[9px] font-black px-2 py-1 rounded italic uppercase ${session.status === 'ABERTA' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>{session.status}</span>
                                     <div className="flex items-center gap-1.5 text-atp-blue font-black text-[10px]">
                                        <Users size={14} /> {sessionRegs.length} INSCRITOS
                                     </div>
                                  </div>
                                  <h3 className="text-2xl font-black text-atp-dark uppercase italic mb-6 group-hover:text-atp-blue transition-colors">{session.name}</h3>
                                  <div className="flex items-center justify-between text-[10px] font-black uppercase text-gray-400 tracking-widest border-t pt-4">
                                     <span>GERENCIAR</span>
                                     <ChevronRight size={18} className="text-atp-blue" />
                                  </div>
                               </button>
                             );
                           })}
                        </div>
                      </>
                    ) : (
                      <div className="space-y-6 animate-fade-in">
                         <div className="bg-atp-dark p-8 rounded-[2.5rem] text-white flex items-center justify-between shadow-xl">
                            <div className="flex items-center gap-6">
                               <button onClick={() => setSelectedChallengeSession(null)} className="p-3 bg-white/10 rounded-xl hover:bg-white/20 transition-all"><ArrowLeft size={20}/></button>
                               <div>
                                  <h2 className="text-2xl font-black uppercase italic leading-none">{selectedChallengeSession.name}</h2>
                                  <p className="text-atp-blue text-[10px] font-black uppercase tracking-[0.3em] mt-1">Lista de Inscritos via Site</p>
                               </div>
                            </div>
                            <div className="bg-white/10 px-6 py-3 rounded-2xl text-center">
                               <p className="text-[10px] font-black text-atp-blue uppercase">Total</p>
                               <p className="text-2xl font-black italic">{registrations.filter(r => r.tournament_id === selectedChallengeSession.id).length}</p>
                            </div>
                         </div>
                         <div className="bg-white rounded-[2.5rem] shadow-xl overflow-hidden border border-gray-100">
                            <table className="w-full text-left">
                               <thead className="bg-gray-50 text-gray-400 text-[10px] uppercase font-black border-b">
                                  <tr>
                                     <th className="p-5 pl-8">Tenista</th>
                                     <th className="p-5">Título</th>
                                     <th className="p-5">Categoria</th>
                                     <th className="p-5 text-right pr-8">Ações</th>
                                  </tr>
                               </thead>
                               <tbody className="divide-y divide-gray-50">
                                  {registrations.filter(r => r.tournament_id === selectedChallengeSession.id).length > 0 ? (
                                    registrations.filter(r => r.tournament_id === selectedChallengeSession.id).map(reg => {
                                      const p = players.find(x => x.id === reg.player_id);
                                      return (
                                        <tr key={reg.id} className="hover:bg-atp-blue/5 transition-colors group">
                                           <td className="p-4 pl-8">
                                              <div className="flex items-center gap-3">
                                                 <img src={p?.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(p?.full_name || '')}&background=000033&color=fff`} className="w-10 h-10 rounded-lg object-cover shadow-sm group-hover:scale-105 transition-transform" />
                                                 <p className="font-black text-atp-dark text-sm uppercase italic">{p?.full_name}</p>
                                              </div>
                                           </td>
                                           <td className="p-4 text-atp-blue font-black text-xs">{p?.club_title || 'N/D'}</td>
                                           <td className="p-4 text-[10px] font-bold text-gray-500 uppercase">{p?.category}</td>
                                           <td className="p-4 text-right pr-8">
                                              <button onClick={() => { if(p) setEditingPlayer(p); }} className="p-2 text-atp-blue hover:bg-white rounded-lg transition-all"><Edit size={16}/></button>
                                           </td>
                                        </tr>
                                      );
                                    })
                                  ) : (
                                    <tr><td colSpan={4} className="p-20 text-center text-gray-400 font-bold uppercase text-xs italic">Nenhum tenista inscrito para esta temporada.</td></tr>
                                  )}
                               </tbody>
                            </table>
                         </div>
                      </div>
                    )}
                 </div>
               )}

               {/* VIEW: PLAYERS LIST */}
               {adminView === 'PLAYERS' && !editingPlayer && (
                 <div className="space-y-6 animate-fade-in">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-6 rounded-[2rem] shadow-sm border border-gray-50">
                       <div className="flex items-center gap-4">
                          <button onClick={() => setAdminView('MENU')} className="p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all"><ArrowLeft size={20}/></button>
                          <h2 className="text-xl font-black text-atp-dark uppercase italic">Base de Atletas</h2>
                       </div>
                       <div className="flex gap-3 w-full sm:w-auto">
                          <div className="relative flex-1">
                             <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-atp-blue" size={18}/>
                             <input type="text" placeholder="Procurar nome..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-12 pr-4 py-3 bg-gray-50 border-transparent rounded-xl text-sm font-bold w-full outline-none focus:ring-2 focus:ring-atp-blue" />
                          </div>
                          <button onClick={() => setEditingPlayer({...MOCK_ADMIN, id: generateId(), points: 0, full_name: '', club_title: '', birth_date: '1990-01-01'})} className="bg-atp-blue text-white font-black py-3 px-6 rounded-xl shadow-lg flex items-center text-xs uppercase tracking-widest hover:bg-atp-dark transition-all"><Plus size={18} className="mr-2" /> Novo Atleta</button>
                       </div>
                    </div>
                    <div className="bg-white rounded-[2rem] shadow-xl overflow-hidden border border-gray-100">
                       <table className="w-full text-left">
                          <thead className="bg-atp-dark text-white text-[10px] uppercase font-black">
                             <tr>
                                <th className="p-5 pl-8">Atleta</th>
                                <th className="p-5">Título</th>
                                <th className="p-5">Classe</th>
                                <th className="p-5">Pontos</th>
                                <th className="p-5 text-right pr-8">Ações</th>
                             </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-50">
                             {players.filter(p => p.full_name.toLowerCase().includes(searchTerm.toLowerCase())).map(p => (
                               <tr key={p.id} className="hover:bg-gray-50 transition-colors group">
                                  <td className="p-4 pl-8">
                                     <div className="flex items-center gap-3">
                                        <img src={p.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.full_name)}&background=000033&color=fff`} className="w-10 h-10 rounded-lg object-cover shadow-sm group-hover:scale-105 transition-transform" />
                                        <p className="font-black text-atp-dark text-sm uppercase italic group-hover:text-atp-blue transition-colors">{p.full_name}</p>
                                     </div>
                                  </td>
                                  <td className="p-4 text-xs font-bold text-atp-blue">{p.club_title}</td>
                                  <td className="p-4"><span className="text-[10px] font-black bg-atp-dark text-white px-2 py-1 rounded italic">Q{p.court_class}</span></td>
                                  <td className="p-4 font-black text-atp-dark">{p.points.toLocaleString()}</td>
                                  <td className="p-4 text-right pr-8">
                                     <button onClick={() => setEditingPlayer(p)} className="p-2 text-atp-blue hover:bg-atp-blue/10 rounded-lg transition-all"><Edit size={18}/></button>
                                  </td>
                               </tr>
                             ))}
                          </tbody>
                       </table>
                    </div>
                 </div>
               )}

               {/* VIEW: TOURNAMENTS LIST */}
               {adminView === 'TOURNAMENTS' && !editingTournament && (
                 <div className="space-y-6 animate-fade-in">
                    <div className="flex items-center justify-between bg-white p-6 rounded-[2rem] shadow-sm border border-gray-50">
                       <div className="flex items-center gap-4">
                          <button onClick={() => setAdminView('MENU')} className="p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all"><ArrowLeft size={20}/></button>
                          <h2 className="text-xl font-black text-atp-dark uppercase italic">Torneios Mata-Mata</h2>
                       </div>
                       <button onClick={() => setEditingTournament({ name: 'TORNEIO MATA-MATA', status: 'ABERTA', type: 'SIMPLES', start_date: new Date().toISOString().split('T')[0], registration_end_date: new Date().toISOString().split('T')[0] })} className="bg-atp-dark text-white font-black py-3 px-6 rounded-xl shadow-lg flex items-center text-xs uppercase tracking-widest hover:bg-atp-blue transition-all"><Plus size={18} className="mr-2" /> Novo Torneio</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       {regularTournaments.map(t => (
                         <div key={t.id} className="bg-white p-8 rounded-[2.5rem] shadow-lg border-l-[12px] border-atp-yellow group">
                            <h3 className="text-2xl font-black text-atp-dark uppercase italic mb-2 leading-none group-hover:text-atp-blue transition-colors">{t.name}</h3>
                            <div className="flex gap-2">
                               <button onClick={() => setEditingTournament(t)} className="flex-1 py-4 bg-gray-100 text-atp-dark rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-gray-200 transition-all">Editar</button>
                               <button className="flex-[2] py-4 bg-atp-dark text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-atp-blue transition-all">Configurar Chaves</button>
                            </div>
                         </div>
                       ))}
                    </div>
                 </div>
               )}

               {/* VIEW: NEWS PANEL */}
               {adminView === 'NEWS' && (
                 <div className="space-y-6 animate-fade-in">
                    <div className="flex items-center justify-between bg-white p-6 rounded-[2rem] shadow-sm border border-gray-50">
                       <div className="flex items-center gap-4">
                          <button onClick={() => setAdminView('MENU')} className="p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-all"><ArrowLeft size={20}/></button>
                          <h2 className="text-xl font-black text-atp-dark uppercase italic">Notícias</h2>
                       </div>
                    </div>
                    <div className="bg-white p-20 rounded-[3rem] text-center border-2 border-dashed border-gray-100">
                       <Newspaper className="mx-auto text-atp-yellow mb-6" size={64} />
                       <h3 className="text-2xl font-black text-atp-dark uppercase italic">Módulo de Comunicados</h3>
                       <p className="text-gray-400 font-bold uppercase text-[10px] tracking-[0.3em] mt-4 max-w-sm mx-auto">Em breve: Publique avisos e fotos das etapas diretamente para os tenistas.</p>
                    </div>
                 </div>
               )}
            </div>
          )}
          
          {currentView === 'h2h' && <HeadToHead players={players} matches={matches} />}
          {currentView === 'tournaments' && <TournamentRegistration tournaments={tournaments} currentUser={user!} />}
        </>
      )}
    </Layout>
  );
};

export default App;
