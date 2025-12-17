
import React, { useState, useEffect, useMemo, useRef } from 'react';
import Layout from './components/Layout';
import RankingTable from './components/RankingTable';
import HeadToHead from './components/HeadToHead';
import PlayerProfile from './components/PlayerProfile';
import TournamentRegistration from './components/TournamentRegistration';
import { Player, UserRole, Match, Tournament, Gender, Handedness, BackhandType, Category, Registration } from './types';
import { Activity, AlertCircle, Users, Trophy, Swords, Trash2, Edit, Plus, ArrowLeft, Save, User, Ruler, Activity as ActivityIcon, Camera, Search, Loader2, Weight, RotateCcw, CheckCircle2, Newspaper, ChevronRight, X, Calendar, Clock, CreditCard, Phone, Mail, List } from 'lucide-react';
import { supabase } from './lib/supabaseClient';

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
  const [user, setUser] = useState<Player | null>(MOCK_ADMIN);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [currentView, setCurrentView] = useState('dashboard');
  const [adminView, setAdminView] = useState<'MENU' | 'PLAYERS' | 'CHALLENGES' | 'REGISTRATIONS'>('MENU');
  
  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);
  const [editingTournament, setEditingTournament] = useState<Partial<Tournament> | null>(null);
  const [viewingTournament, setViewingTournament] = useState<Tournament | null>(null);
  const [currentRegistrations, setCurrentRegistrations] = useState<any[]>([]);
  
  const [isNewPlayer, setIsNewPlayer] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [saveResult, setSaveResult] = useState<{ success: boolean; message: string } | null>(null);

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
    } catch (err) {
      console.error("Erro ao carregar dados:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchTournamentRegistrations = async (tournament: Tournament) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('registrations')
        .select(`
          *,
          player:profiles!player_id(*),
          partner:profiles!partner_id(*)
        `)
        .eq('tournament_id', tournament.id);
      
      if (error) throw error;
      setCurrentRegistrations(data || []);
      setViewingTournament(tournament);
      setAdminView('REGISTRATIONS');
    } catch (err: any) {
      alert("Erro ao buscar inscritos: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const activePlayers = useMemo(() => players.filter(p => p.is_active !== false), [players]);

  const filteredAndSortedPlayers = useMemo(() => {
    return players
      .filter(p => p.full_name.toLowerCase().includes(searchTerm.toLowerCase()) || p.email.toLowerCase().includes(searchTerm.toLowerCase()))
      .sort((a, b) => {
        if (a.court_class !== b.court_class) return a.court_class - b.court_class;
        return b.points - a.points;
      });
  }, [players, searchTerm]);

  const getRankInClass = (player: Player) => {
    const classPlayers = players
      .filter(p => p.court_class === player.court_class && p.is_active !== false)
      .sort((a, b) => b.points - a.points);
    const rank = classPlayers.findIndex(p => p.id === player.id) + 1;
    return rank > 0 ? `#${rank}` : '-';
  };

  const savePlayerToSupabase = async (playerData: Player) => {
    setIsSaving(true);
    try {
      const payload = { ...playerData, is_active: playerData.is_active ?? true };
      const { error } = await supabase.from('profiles').upsert(payload);
      if (error) throw error;
      await fetchAllData();
      setSaveResult({ success: true, message: isNewPlayer ? "Cadastro realizado!" : "Alterações salvas!" });
      return true;
    } catch (err: any) {
      setSaveResult({ success: false, message: "Erro ao salvar: " + err.message });
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  // Fix: Added handleRestorePlayer to reactivate a player's profile
  const handleRestorePlayer = async (id: string) => {
    try {
      const { error } = await supabase.from('profiles').update({ is_active: true }).eq('id', id);
      if (error) throw error;
      await fetchAllData();
    } catch (err: any) {
      alert("Erro ao restaurar atleta: " + err.message);
    }
  };

  const toggleTournamentModality = (mod: 'SIMPLES' | 'DUPLAS') => {
    if (!editingTournament) return;
    const current = editingTournament.type || 'AMBOS';
    let isSimples = current === 'SIMPLES' || current === 'AMBOS';
    let isDuplas = current === 'DUPLAS' || current === 'AMBOS';
    if (mod === 'SIMPLES') isSimples = !isSimples;
    if (mod === 'DUPLAS') isDuplas = !isDuplas;
    let next: 'SIMPLES' | 'DUPLAS' | 'AMBOS' = 'AMBOS';
    if (isSimples && isDuplas) next = 'AMBOS';
    else if (isSimples) next = 'SIMPLES';
    else if (isDuplas) next = 'DUPLAS';
    else next = 'SIMPLES'; 
    setEditingTournament({ ...editingTournament, type: next });
  };

  const saveTournament = async () => {
    if (!editingTournament?.name) return;
    setIsSaving(true);
    try {
      const payload: any = {
        id: editingTournament.id || crypto.randomUUID(),
        name: editingTournament.name,
        start_date: editingTournament.start_date || new Date().toISOString().split('T')[0],
        status: editingTournament.status || 'ABERTA',
        type: editingTournament.type || 'AMBOS'
      };
      if (editingTournament.registration_end_date) payload.registration_end_date = editingTournament.registration_end_date;
      const { error } = await supabase.from('tournaments').upsert(payload);
      if (error) throw error;
      await fetchAllData();
      setSaveResult({ success: true, message: "Desafio publicado!" });
      setEditingTournament(null);
    } catch (err: any) {
      setSaveResult({ success: false, message: err.message });
    } finally {
      setIsSaving(false);
    }
  };

  const closeResultModal = () => {
    if (saveResult?.success) {
      setEditingPlayer(null);
      setIsNewPlayer(false);
    }
    setSaveResult(null);
  };

  return (
    <Layout currentUser={user} currentView={currentView} onNavigate={(view) => { setCurrentView(view); setAdminView('MENU'); setEditingPlayer(null); setEditingTournament(null); setViewingTournament(null); }} onLogout={() => alert('Saindo...')}>
      
      {saveResult && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-atp-dark/80 backdrop-blur-md">
          <div className="bg-white rounded-[2.5rem] shadow-2xl max-w-sm w-full p-10 flex flex-col items-center text-center">
            <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 shadow-xl ${saveResult.success ? 'bg-atp-blue text-white' : 'bg-red-500 text-white'}`}>
              {saveResult.success ? <CheckCircle2 size={56} /> : <AlertCircle size={56} />}
            </div>
            <h3 className="text-2xl font-black text-atp-dark uppercase italic mb-3">{saveResult.success ? 'Concluido' : 'Atenção'}</h3>
            <p className="text-gray-500 font-bold text-xs mb-8 leading-relaxed">{saveResult.message}</p>
            <button onClick={closeResultModal} className="w-full py-4 bg-atp-dark text-white rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-atp-blue transition-all">OK</button>
          </div>
        </div>
      )}

      {currentView === 'dashboard' && <RankingTable players={activePlayers} />}

      {currentView === 'admin_players' && (
        <div className="animate-fade-in max-w-6xl mx-auto">
           {adminView === 'MENU' && (
             <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-4">
                <button onClick={() => setAdminView('PLAYERS')} className="group bg-white p-10 rounded-[3rem] shadow-sm hover:shadow-2xl transition-all h-80 flex flex-col items-center text-center border border-gray-100">
                   <div className="p-8 rounded-[2.5rem] bg-atp-blue text-white shadow-xl mb-8 group-hover:scale-110 transition-transform"><Users size={48} /></div>
                   <h3 className="text-3xl font-black text-atp-dark uppercase italic mb-3">Tenistas</h3>
                   <p className="text-gray-400 text-[11px] font-bold uppercase tracking-widest">Base de Dados e Ranking</p>
                </button>
                <button onClick={() => setAdminView('CHALLENGES')} className="group bg-white p-10 rounded-[3rem] shadow-sm hover:shadow-2xl transition-all h-80 flex flex-col items-center text-center border border-gray-100">
                   <div className="p-8 rounded-[2.5rem] bg-atp-yellow text-atp-dark shadow-xl mb-8 group-hover:scale-110 transition-transform"><Trophy size={48} /></div>
                   <h3 className="text-3xl font-black text-atp-dark uppercase italic mb-3">Desafios</h3>
                   <p className="text-gray-400 text-[11px] font-bold uppercase tracking-widest">Controle de Inscrições</p>
                </button>
             </div>
           )}

           {adminView === 'CHALLENGES' && !editingTournament && (
             <div className="space-y-6 animate-fade-in">
                <div className="flex items-center justify-between">
                   <button onClick={() => setAdminView('MENU')} className="p-3 bg-white rounded-2xl shadow-sm hover:bg-gray-50 transition-all"><ArrowLeft size={20}/></button>
                   <button onClick={() => setEditingTournament({ name: '', status: 'ABERTA', type: 'AMBOS', start_date: new Date().toISOString().split('T')[0], registration_end_date: new Date().toISOString().split('T')[0] })} className="bg-atp-blue text-white font-black py-3 px-6 rounded-xl shadow-lg flex items-center text-xs uppercase tracking-widest transform active:scale-95"><Plus size={18} className="mr-2" /> Novo Desafio</button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                   {tournaments.map(t => (
                     <div key={t.id} className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-gray-100 relative overflow-hidden group">
                        <div className="absolute top-0 left-0 w-2 h-full bg-atp-yellow"></div>
                        <div className="flex justify-between mb-4">
                           <span className={`text-[9px] font-black uppercase px-2 py-1 rounded ${t.status === 'ABERTA' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>{t.status}</span>
                           <div className="flex gap-2">
                             <button onClick={() => fetchTournamentRegistrations(t)} className="text-atp-blue hover:text-atp-dark" title="Ver Inscritos"><List size={18}/></button>
                             <button onClick={() => setEditingTournament(t)} className="text-gray-300 hover:text-atp-blue"><Edit size={18}/></button>
                           </div>
                        </div>
                        <h4 className="text-xl font-black text-atp-dark uppercase italic mb-2 leading-none">{t.name}</h4>
                        <p className="text-[10px] font-bold text-gray-400 uppercase mb-4">Início: {new Date(t.start_date).toLocaleDateString()}</p>
                        <span className="text-[9px] font-black text-atp-blue uppercase tracking-widest bg-atp-blue/5 px-3 py-1.5 rounded-xl">{t.type}</span>
                     </div>
                   ))}
                </div>
             </div>
           )}

           {adminView === 'REGISTRATIONS' && viewingTournament && (
             <div className="space-y-6 animate-fade-in">
                <div className="flex items-center justify-between">
                   <div className="flex items-center">
                     <button onClick={() => setAdminView('CHALLENGES')} className="mr-4 p-3 bg-white rounded-2xl shadow-sm hover:bg-gray-50"><ArrowLeft size={20}/></button>
                     <div>
                       <h3 className="text-2xl font-black text-atp-dark uppercase italic leading-none">{viewingTournament.name} | Inscritos</h3>
                       <p className="text-atp-blue text-[10px] font-bold uppercase tracking-widest mt-1">Nippon Control Panel</p>
                     </div>
                   </div>
                   <div className="bg-atp-dark text-atp-yellow px-4 py-2 rounded-xl font-black text-xs uppercase italic">{currentRegistrations.length} CADASTRADOS</div>
                </div>

                <div className="bg-white rounded-[2.5rem] shadow-sm overflow-hidden border border-gray-100">
                   <table className="w-full text-left">
                      <thead className="bg-gray-50 text-gray-400 text-[10px] uppercase font-black border-b">
                         <tr>
                           <th className="p-6">Tenista / Dupla</th>
                           <th className="p-6">Nº Título</th>
                           <th className="p-6 text-center">Modo</th>
                           <th className="p-6 text-center">Classe</th>
                           <th className="p-6 text-center">Sexo</th>
                           <th className="p-6 text-center">Cat.</th>
                           <th className="p-6 text-right">Data Inscr.</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                         {currentRegistrations.map(reg => (
                           <tr key={reg.id} className="hover:bg-atp-blue/5 transition-all group">
                              <td className="p-6">
                                <div className="flex flex-col">
                                  <div className="font-black text-atp-dark text-sm uppercase italic">{reg.player?.full_name}</div>
                                  {reg.modality === 'DUPLAS' && reg.partner && (
                                    <div className="text-[10px] font-bold text-atp-blue flex items-center mt-1">
                                      <Users size={10} className="mr-1" /> {reg.partner.full_name}
                                    </div>
                                  )}
                                </div>
                              </td>
                              <td className="p-6 font-bold text-atp-blue text-sm uppercase">{reg.club_title || reg.player?.club_title || '---'}</td>
                              <td className="p-6 text-center"><span className={`text-[9px] font-black uppercase px-2 py-1 rounded ${reg.modality === 'DUPLAS' ? 'bg-indigo-100 text-indigo-700' : 'bg-atp-blue/10 text-atp-blue'}`}>{reg.modality}</span></td>
                              <td className="p-6 text-center"><span className="bg-atp-dark text-white text-[10px] font-black px-3 py-1.5 rounded-xl italic">Q{reg.player?.court_class}</span></td>
                              <td className="p-6 text-center text-xs font-bold text-gray-500 uppercase">{reg.player?.gender || 'N/D'}</td>
                              <td className="p-6 text-center text-xs font-bold text-gray-400 uppercase italic">{reg.player?.category || 'UNDER'}</td>
                              <td className="p-6 text-right text-[10px] font-bold text-gray-400 uppercase">{new Date(reg.created_at).toLocaleDateString()}</td>
                           </tr>
                         ))}
                         {currentRegistrations.length === 0 && (
                           <tr><td colSpan={7} className="p-20 text-center font-bold text-gray-300 uppercase italic tracking-widest">Nenhuma inscrição encontrada para este desafio</td></tr>
                         )}
                      </tbody>
                   </table>
                </div>
             </div>
           )}

           {editingTournament && (
             <div className="max-w-2xl mx-auto bg-white p-12 rounded-[3.5rem] shadow-2xl border animate-fade-in relative">
                <button onClick={() => setEditingTournament(null)} className="absolute top-8 right-8 text-gray-300 hover:text-atp-dark"><X size={32}/></button>
                <h3 className="text-3xl font-black text-atp-dark uppercase italic text-center mb-10">Configurar Desafio</h3>
                <div className="space-y-6">
                   <div>
                      <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Nome (Ex: 1T2026)</label>
                      <input type="text" value={editingTournament.name || ''} onChange={(e) => setEditingTournament({...editingTournament, name: e.target.value})} className="w-full bg-gray-50 p-4 rounded-2xl font-black text-atp-dark uppercase italic text-lg outline-none" />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-[10px] uppercase font-black text-gray-300 mb-1 block">Início</label>
                        <input type="date" value={editingTournament.start_date || ''} onChange={(e) => setEditingTournament({...editingTournament, start_date: e.target.value})} className="w-full bg-gray-50 p-4 rounded-2xl font-bold outline-none" />
                      </div>
                      <div>
                        <label className="text-[10px] uppercase font-black text-gray-300 mb-1 block">Fim Inscr.</label>
                        <input type="date" value={editingTournament.registration_end_date || ''} onChange={(e) => setEditingTournament({...editingTournament, registration_end_date: e.target.value})} className="w-full bg-gray-50 p-4 rounded-2xl font-bold outline-none" />
                      </div>
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                      <button onClick={() => toggleTournamentModality('SIMPLES')} className={`py-6 rounded-2xl font-black uppercase text-xs border-2 transition-all ${editingTournament.type === 'SIMPLES' || editingTournament.type === 'AMBOS' ? 'bg-atp-blue text-white border-atp-blue' : 'bg-white text-gray-300 border-gray-100'}`}>Simples</button>
                      <button onClick={() => toggleTournamentModality('DUPLAS')} className={`py-6 rounded-2xl font-black uppercase text-xs border-2 transition-all ${editingTournament.type === 'DUPLAS' || editingTournament.type === 'AMBOS' ? 'bg-atp-blue text-white border-atp-blue' : 'bg-white text-gray-300 border-gray-100'}`}>Duplas</button>
                   </div>
                   <button onClick={saveTournament} disabled={isSaving} className="w-full py-5 bg-atp-dark text-white rounded-2xl font-black uppercase tracking-widest hover:bg-atp-blue transition-all shadow-xl">SALVAR DESAFIO</button>
                </div>
             </div>
           )}

           {adminView === 'PLAYERS' && !editingPlayer && (
             <div className="space-y-6 animate-fade-in">
                <div className="flex items-center justify-between">
                   <button onClick={() => setAdminView('MENU')} className="p-3 bg-white rounded-2xl shadow-sm hover:bg-gray-50 transition-all"><ArrowLeft size={20}/></button>
                   <div className="flex gap-3">
                      <div className="relative"><Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18}/><input type="text" placeholder="Filtrar por nome ou título..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-12 pr-4 py-3 bg-white border rounded-xl text-sm font-bold w-64 outline-none focus:ring-2 focus:ring-atp-blue" /></div>
                      <button onClick={() => { setEditingPlayer({...MOCK_ADMIN, id: crypto.randomUUID(), points: 0, full_name: '', club_title: ''}); setIsNewPlayer(true); }} className="bg-atp-blue text-white font-black py-3 px-6 rounded-xl shadow-lg flex items-center text-xs uppercase tracking-widest transform active:scale-95"><Plus size={18} className="mr-2" /> Novo Atleta</button>
                   </div>
                </div>
                <div className="bg-white rounded-[2.5rem] shadow-sm overflow-hidden border border-gray-100">
                   <table className="w-full text-left">
                      <thead className="bg-gray-50 text-gray-400 text-[10px] uppercase font-black border-b">
                         <tr><th className="p-6">Tenista</th><th className="p-6">Título</th><th className="p-6 text-center">Classe</th><th className="p-6 text-center">Ranking</th><th className="p-6 text-right">Ações</th></tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                         {filteredAndSortedPlayers.map(p => (
                           <tr key={p.id} className={`hover:bg-atp-blue/5 transition-all ${p.is_active === false ? 'opacity-40 grayscale' : ''}`}>
                              <td className="p-6"><div className="flex items-center"><img src={p.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.full_name)}&background=000033&color=fff`} className="w-12 h-12 rounded-2xl mr-4 object-cover border-2 border-white shadow-sm" /><div className="font-black text-atp-dark text-sm uppercase italic">{p.full_name}</div></div></td>
                              <td className="p-6 font-bold text-atp-blue text-sm uppercase">{p.club_title || '---'}</td>
                              <td className="p-6 text-center"><span className="bg-atp-dark text-white text-[10px] font-black px-3 py-1.5 rounded-xl italic">Q{p.court_class}</span></td>
                              <td className="p-6 text-center font-black text-atp-blue">{getRankInClass(p)}</td>
                              <td className="p-6 text-right">
                                 <div className="flex justify-end space-x-2">
                                    <button onClick={() => { setEditingPlayer(p); setIsNewPlayer(false); }} className="p-3 bg-white border rounded-xl text-atp-dark hover:bg-gray-50 transition-colors shadow-sm"><Edit size={18}/></button>
                                    {p.is_active !== false ? <button onClick={() => supabase.from('profiles').update({is_active: false}).eq('id', p.id).then(() => fetchAllData())} className="p-3 bg-red-50 text-red-600 border border-red-100 rounded-xl hover:bg-red-100 transition-colors shadow-sm"><Trash2 size={18}/></button> : <button onClick={() => handleRestorePlayer(p.id)} className="p-3 bg-green-50 text-green-600 border border-green-100 rounded-xl shadow-sm"><RotateCcw size={18}/></button>}
                                 </div>
                              </td>
                           </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
             </div>
           )}

           {adminView === 'PLAYERS' && editingPlayer && (
             <div className="animate-fade-in max-w-4xl mx-auto pb-20">
                <div className="flex items-center mb-8">
                   <button onClick={() => setEditingPlayer(null)} className="mr-4 p-3 bg-white rounded-2xl shadow-sm hover:bg-gray-100"><ArrowLeft size={20}/></button>
                   <div>
                      <h3 className="text-2xl font-black text-atp-dark uppercase italic leading-none">{isNewPlayer ? 'Novo Cadastro' : 'Edição Técnica'}</h3>
                      <p className="text-atp-blue text-[10px] font-bold uppercase tracking-widest mt-1">Nippon Club Database</p>
                   </div>
                </div>

                <div className="bg-white rounded-[3rem] p-12 shadow-2xl border border-gray-50">
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                      <div className="col-span-1 lg:col-span-2">
                         <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Nome Completo</label>
                         <input type="text" value={editingPlayer.full_name} onChange={(e) => setEditingPlayer({...editingPlayer, full_name: e.target.value})} className="w-full bg-gray-50 px-6 py-4 rounded-2xl font-bold text-atp-dark outline-none focus:bg-white border-2 border-transparent focus:border-atp-blue/20 transition-all" />
                      </div>
                      <div>
                         <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Nº Título do Clube</label>
                         <div className="relative"><CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-atp-blue" size={18}/><input type="text" value={editingPlayer.club_title || ''} onChange={(e) => setEditingPlayer({...editingPlayer, club_title: e.target.value})} className="w-full bg-gray-50 pl-12 py-4 rounded-2xl font-bold text-atp-dark outline-none focus:bg-white border-2 border-transparent focus:border-atp-blue/20 transition-all uppercase" placeholder="9999-00" /></div>
                      </div>

                      <div>
                         <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">E-mail / Login</label>
                         <div className="relative"><Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18}/><input type="email" value={editingPlayer.email} onChange={(e) => setEditingPlayer({...editingPlayer, email: e.target.value})} className="w-full bg-gray-50 pl-12 py-4 rounded-2xl font-bold text-atp-dark outline-none" /></div>
                      </div>
                      <div>
                         <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Telefone</label>
                         <div className="relative"><Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18}/><input type="text" value={editingPlayer.phone} onChange={(e) => setEditingPlayer({...editingPlayer, phone: e.target.value})} className="w-full bg-gray-50 pl-12 py-4 rounded-2xl font-bold text-atp-dark outline-none" /></div>
                      </div>
                      <div>
                         <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Classe (Quadra)</label>
                         <select value={editingPlayer.court_class} onChange={(e) => setEditingPlayer({...editingPlayer, court_class: Number(e.target.value)})} className="w-full bg-gray-50 px-6 py-4 rounded-2xl font-bold text-atp-dark outline-none">
                            {Array.from({length: 10}, (_, i) => i + 1).map(c => <option key={c} value={c}>Quadra {c}</option>)}
                         </select>
                      </div>

                      <div>
                         <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Sexo</label>
                         <select value={editingPlayer.gender} onChange={(e) => setEditingPlayer({...editingPlayer, gender: e.target.value as Gender})} className="w-full bg-gray-50 px-6 py-4 rounded-2xl font-bold text-atp-dark outline-none">
                            {Object.values(Gender).map(v => <option key={v} value={v}>{v}</option>)}
                         </select>
                      </div>
                      <div>
                         <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Data de Nascimento</label>
                         <input type="date" value={editingPlayer.birth_date} onChange={(e) => setEditingPlayer({...editingPlayer, birth_date: e.target.value})} className="w-full bg-gray-50 px-6 py-4 rounded-2xl font-bold text-atp-dark outline-none" />
                      </div>
                      <div>
                         <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Categoria</label>
                         <select value={editingPlayer.category} onChange={(e) => setEditingPlayer({...editingPlayer, category: e.target.value as Category})} className="w-full bg-gray-50 px-6 py-4 rounded-2xl font-bold text-atp-dark outline-none">
                            <option value={Category.UNDER}>UNDER (Sub 59)</option>
                            <option value={Category.SENIOR}>SENIOR (59+)</option>
                         </select>
                      </div>

                      <div>
                         <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Mão Dominante</label>
                         <select value={editingPlayer.forehand} onChange={(e) => setEditingPlayer({...editingPlayer, forehand: e.target.value as Handedness})} className="w-full bg-gray-50 px-6 py-4 rounded-2xl font-bold text-atp-dark outline-none">
                            {Object.values(Handedness).map(v => <option key={v} value={v}>{v}</option>)}
                         </select>
                      </div>
                      <div>
                         <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Tipo de Backhand</label>
                         <select value={editingPlayer.backhand} onChange={(e) => setEditingPlayer({...editingPlayer, backhand: e.target.value as BackhandType})} className="w-full bg-gray-50 px-6 py-4 rounded-2xl font-bold text-atp-dark outline-none">
                            {Object.values(BackhandType).map(v => <option key={v} value={v}>{v}</option>)}
                         </select>
                      </div>
                      <div>
                         <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Pontos Ranking</label>
                         <input type="number" value={editingPlayer.points} onChange={(e) => setEditingPlayer({...editingPlayer, points: Number(e.target.value)})} className="w-full bg-gray-50 px-6 py-4 rounded-2xl font-black text-atp-blue outline-none" />
                      </div>

                      <div>
                         <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Altura (cm)</label>
                         <div className="relative"><Ruler className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18}/><input type="number" value={editingPlayer.height_cm} onChange={(e) => setEditingPlayer({...editingPlayer, height_cm: Number(e.target.value)})} className="w-full bg-gray-50 pl-12 py-4 rounded-2xl font-bold" /></div>
                      </div>
                      <div>
                         <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">Peso (kg)</label>
                         <div className="relative"><Weight className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18}/><input type="number" value={editingPlayer.weight_kg} onChange={(e) => setEditingPlayer({...editingPlayer, weight_kg: Number(e.target.value)})} className="w-full bg-gray-50 pl-12 py-4 rounded-2xl font-bold" /></div>
                      </div>
                      <div>
                         <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block">URL Avatar</label>
                         <input type="text" value={editingPlayer.avatar_url} onChange={(e) => setEditingPlayer({...editingPlayer, avatar_url: e.target.value})} className="w-full bg-gray-50 px-6 py-4 rounded-2xl font-bold text-xs" placeholder="https://..." />
                      </div>
                   </div>

                   <div className="mt-12 flex gap-4">
                      <button onClick={() => setEditingPlayer(null)} className="flex-1 py-5 bg-gray-100 text-gray-500 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-gray-200 transition-all">Descartar</button>
                      <button onClick={() => savePlayerToSupabase(editingPlayer)} disabled={isSaving} className="flex-[2] py-5 bg-atp-blue text-white rounded-2xl font-black uppercase text-xs tracking-[0.2em] shadow-lg hover:bg-atp-dark transition-all flex items-center justify-center">
                         {isSaving ? <Loader2 className="animate-spin" size={24} /> : <><Save size={20} className="mr-3" /> SALVAR FICHA TÉCNICA</>}
                      </button>
                   </div>
                </div>
             </div>
           )}
        </div>
      )}
      
      {currentView === 'h2h' && <HeadToHead players={activePlayers} matches={matches} />}
      {currentView === 'profile' && <PlayerProfile player={user!} currentUserRole={user!.role} isOwnProfile={true} onSave={savePlayerToSupabase} />}
      {currentView === 'tournaments' && <TournamentRegistration tournaments={tournaments} currentUser={user!} />}
    </Layout>
  );
};

export default App;
