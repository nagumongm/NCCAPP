
import React, { useState, useEffect, useMemo } from 'react';
import { Tournament, Player, Registration } from '../types';
import { Calendar, CheckCircle, Clock, Trophy, User, Users, X, ChevronRight, Loader2, Star, Search, CreditCard, ArrowRight, Mail, Phone, Hash, Info } from 'lucide-react';
import { supabase } from '../lib/supabaseClient';

interface TournamentRegistrationProps {
  tournaments: Tournament[];
  currentUser: Player;
}

const TournamentRegistration: React.FC<TournamentRegistrationProps> = ({ tournaments, currentUser }) => {
  const [selectedTournament, setSelectedTournament] = useState<Tournament | null>(null);
  const [userRegistrations, setUserRegistrations] = useState<Registration[]>([]);
  const [isRegistering, setIsRegistering] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  
  // States for flow: 'CHOICE' | 'FORM' | 'CONFIRM'
  const [regStep, setRegStep] = useState<'CHOICE' | 'FORM' | 'CONFIRM'>('CHOICE');
  const [selectedModality, setSelectedModality] = useState<'SIMPLES' | 'DUPLAS' | null>(null);
  const [clubTitle, setClubTitle] = useState(currentUser.club_title || '');
  
  const [players, setPlayers] = useState<Player[]>([]);
  const [partnerSearch, setPartnerSearch] = useState('');
  const [selectedPartner, setSelectedPartner] = useState<Player | null>(null);

  useEffect(() => {
    fetchRegistrations();
    fetchPlayers();
  }, [currentUser]);

  const fetchRegistrations = async () => {
    const { data } = await supabase.from('registrations').select('*').eq('player_id', currentUser.id);
    if (data) setUserRegistrations(data as Registration[]);
  };

  const fetchPlayers = async () => {
    const { data } = await supabase.from('profiles').select('*').neq('id', currentUser.id).eq('is_active', true);
    if (data) setPlayers(data as Player[]);
  };

  const filteredPartners = useMemo(() => {
    if (!partnerSearch || partnerSearch.length < 2) return [];
    return players.filter(p => 
      p.full_name.toLowerCase().includes(partnerSearch.toLowerCase()) ||
      p.club_title?.toLowerCase().includes(partnerSearch.toLowerCase())
    ).slice(0, 5);
  }, [partnerSearch, players]);

  const formatDateSafe = (dateStr: string) => {
    if (!dateStr) return 'N/D';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('pt-BR');
  };

  const handleStartForm = (modality: 'SIMPLES' | 'DUPLAS') => {
    setSelectedModality(modality);
    setRegStep('FORM');
  };

  const handleFinalSubmit = async () => {
    if (!selectedTournament || !selectedModality) return;
    setIsRegistering(true);
    try {
      const payload: any = {
        id: crypto.randomUUID(),
        tournament_id: selectedTournament.id,
        player_id: currentUser.id,
        modality: selectedModality,
        club_title: clubTitle,
        created_at: new Date().toISOString()
      };
      if (selectedModality === 'DUPLAS' && selectedPartner) payload.partner_id = selectedPartner.id;
      
      const { error } = await supabase.from('registrations').insert(payload);
      if (error) throw error;
      
      await fetchRegistrations();
      setShowSuccess(true);
      setTimeout(() => { setShowSuccess(false); resetState(); }, 2500);
    } catch (err: any) {
      alert("Erro na inscrição: " + err.message);
    } finally {
      setIsRegistering(false);
    }
  };

  const resetState = () => {
    setSelectedTournament(null);
    setRegStep('CHOICE');
    setSelectedModality(null);
    setClubTitle(currentUser.club_title || '');
    setSelectedPartner(null);
    setPartnerSearch('');
  };

  const isUserRegistered = (tournamentId: string) => userRegistrations.some(r => r.tournament_id === tournamentId);
  const isRegistrationOpen = (tournament: Tournament) => {
    if (!tournament.registration_end_date) return true;
    const deadline = new Date(tournament.registration_end_date + 'T23:59:59');
    return new Date() <= deadline;
  };

  const InfoCard = ({ p, title }: { p: Player, title: string }) => (
    <div className="bg-gray-50 border border-gray-100 rounded-[2rem] p-6 text-left relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform"><User size={64}/></div>
      <p className="text-atp-blue text-[9px] font-black uppercase tracking-widest mb-3">{title}</p>
      <div className="flex items-center gap-4 mb-4">
        <img src={p.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.full_name)}&background=000033&color=fff`} className="w-14 h-14 rounded-2xl object-cover border-2 border-white shadow-sm" />
        <div>
          <h4 className="font-black text-atp-dark uppercase italic leading-none">{p.full_name}</h4>
          <p className="text-[10px] font-bold text-gray-400 uppercase mt-1">Q{p.court_class} • {p.points.toLocaleString()} PTS</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center text-[10px] font-bold text-gray-500"><Mail size={12} className="mr-2 text-atp-blue" /> {p.email}</div>
        <div className="flex items-center text-[10px] font-bold text-gray-500"><Phone size={12} className="mr-2 text-atp-blue" /> {p.phone || 'N/D'}</div>
        <div className="flex items-center text-[10px] font-bold text-gray-500"><CreditCard size={12} className="mr-2 text-atp-blue" /> Título: {p.club_title || 'N/D'}</div>
      </div>
    </div>
  );

  return (
    <div className="space-y-12 animate-fade-in pb-20">
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         {tournaments.filter(t => t.status === 'ABERTA').map(tournament => {
           const registered = isUserRegistered(tournament.id);
           const open = isRegistrationOpen(tournament);
           return (
             <button 
               key={tournament.id} 
               onClick={() => !registered && open && setSelectedTournament(tournament)}
               disabled={registered || !open}
               className={`group relative h-80 w-full p-10 rounded-[4rem] text-left transition-all border-b-[12px] overflow-hidden shadow-xl ${
                 registered ? 'bg-gray-100 border-gray-300 grayscale opacity-80' : !open ? 'bg-gray-50 border-red-200' : 'bg-white border-atp-yellow hover:shadow-2xl hover:-translate-y-2'
               }`}
             >
                <div className="absolute bottom-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-all"><Trophy size={160}/></div>
                <div className="relative z-10 flex flex-col h-full">
                  <div className="flex justify-between items-start mb-6">
                    <div className="p-4 bg-atp-dark text-white rounded-3xl shadow-lg"><Star size={32} className={registered ? 'text-gray-400' : 'text-atp-yellow'} /></div>
                    {registered && <div className="bg-green-100 text-green-700 px-5 py-2 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-sm">JÁ INSCRITO</div>}
                    {!open && !registered && <div className="bg-red-100 text-red-600 px-5 py-2 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-sm">INSCRIÇÕES ENCERRADAS</div>}
                  </div>
                  <h3 className="text-4xl font-black text-atp-dark uppercase italic leading-tight mb-2">
                    {tournament.name} <span className="text-atp-blue/50 ml-2">| DESAFIO</span>
                  </h3>
                  <div className="mt-auto">
                    <p className="text-atp-blue font-black text-[10px] uppercase tracking-[0.2em] mb-1 flex items-center"><Clock size={12} className="mr-2" /> PRAZO: {formatDateSafe(tournament.registration_end_date)}</p>
                    <p className="text-gray-400 font-bold text-xs uppercase flex items-center">EVENTO: {formatDateSafe(tournament.start_date)} {open && !registered && <ChevronRight className="ml-auto text-atp-blue group-hover:translate-x-2 transition-transform" size={24} />}</p>
                  </div>
                </div>
             </button>
           );
         })}
       </div>

       {/* MODAL DE INSCRIÇÃO MULTI-STEP */}
       {selectedTournament && (
         <div className="fixed inset-0 z-[150] flex items-center justify-center p-6 bg-atp-dark/95 backdrop-blur-xl animate-fade-in overflow-y-auto">
           <div className="bg-white rounded-[4rem] shadow-2xl max-w-3xl w-full p-12 text-center relative overflow-hidden my-auto">
              <button onClick={resetState} className="absolute top-8 right-8 text-gray-300 hover:text-atp-dark transition-colors"><X size={32}/></button>
              
              <div className="mb-10">
                <div className="w-20 h-20 bg-atp-yellow text-atp-dark rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl"><Trophy size={40} /></div>
                <h3 className="text-3xl font-black text-atp-dark uppercase italic">{selectedTournament.name}</h3>
                <div className="flex items-center justify-center gap-2 mt-4">
                  <div className={`h-1.5 w-12 rounded-full transition-colors ${regStep === 'CHOICE' ? 'bg-atp-blue' : 'bg-gray-100'}`}></div>
                  <div className={`h-1.5 w-12 rounded-full transition-colors ${regStep === 'FORM' ? 'bg-atp-blue' : 'bg-gray-100'}`}></div>
                  <div className={`h-1.5 w-12 rounded-full transition-colors ${regStep === 'CONFIRM' ? 'bg-atp-blue' : 'bg-gray-100'}`}></div>
                </div>
              </div>

              {showSuccess ? (
                <div className="py-20 animate-bounce">
                  <div className="w-24 h-24 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-xl"><CheckCircle size={56} /></div>
                  <p className="text-green-600 font-black uppercase text-2xl italic tracking-widest">Inscrição Efetuada!</p>
                  <p className="text-gray-400 text-xs font-bold uppercase mt-2">Bem-vindo ao Desafio Nippon</p>
                </div>
              ) : regStep === 'CHOICE' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <button onClick={() => handleStartForm('SIMPLES')} className="group bg-gray-50 p-12 rounded-[3.5rem] hover:bg-atp-blue transition-all border border-gray-100 flex flex-col items-center transform active:scale-95">
                     <div className="p-8 bg-white rounded-[2rem] text-atp-dark mb-8 group-hover:scale-110 shadow-sm transition-transform"><User size={48} /></div>
                     <span className="text-2xl font-black text-atp-dark uppercase italic group-hover:text-white transition-colors">Simples</span>
                     <p className="text-[10px] font-bold text-gray-400 uppercase mt-3 group-hover:text-white/70">Individual Ranking</p>
                  </button>
                  <button onClick={() => handleStartForm('DUPLAS')} className="group bg-gray-50 p-12 rounded-[3.5rem] hover:bg-atp-dark transition-all border border-gray-100 flex flex-col items-center transform active:scale-95">
                     <div className="p-8 bg-white rounded-[2rem] text-atp-dark mb-8 group-hover:scale-110 shadow-sm transition-transform"><Users size={48} /></div>
                     <span className="text-2xl font-black text-atp-dark uppercase italic group-hover:text-white transition-colors">Duplas</span>
                     <p className="text-[10px] font-bold text-gray-400 uppercase mt-3 group-hover:text-white/70">Equipe Nippon Spirit</p>
                  </button>
                </div>
              ) : regStep === 'FORM' ? (
                <div className="space-y-8 animate-fade-in">
                   <InfoCard p={currentUser} title="Meus Dados (Titular)" />
                   
                   <div className="text-left space-y-6">
                      <div>
                        <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block ml-2">Nº do Título do Clube</label>
                        <div className="relative"><CreditCard className="absolute left-5 top-1/2 -translate-y-1/2 text-atp-blue" size={20} /><input type="text" value={clubTitle} onChange={(e) => setClubTitle(e.target.value)} className="w-full bg-gray-50 border-2 border-transparent focus:border-atp-blue/30 p-5 pl-14 rounded-3xl outline-none font-black text-atp-dark text-lg" placeholder="EX: 9999-00" /></div>
                      </div>

                      {selectedModality === 'DUPLAS' && (
                        <div className="space-y-4">
                           <div className="relative">
                              <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block ml-2">Buscar Parceiro de Dupla</label>
                              <div className="relative">
                                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-atp-blue" size={20} />
                                <input type="text" value={selectedPartner ? selectedPartner.full_name : partnerSearch} onChange={(e) => { setPartnerSearch(e.target.value); setSelectedPartner(null); }} className={`w-full bg-gray-50 border-2 p-5 pl-14 rounded-3xl outline-none font-black text-lg transition-all ${selectedPartner ? 'border-green-500 text-green-700 bg-green-50/30' : 'border-transparent focus:border-atp-blue/30 text-atp-dark'}`} placeholder="NOME OU TÍTULO DO PARCEIRO..." disabled={!!selectedPartner} />
                                {selectedPartner && <button onClick={() => setSelectedPartner(null)} className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500"><X size={20}/></button>}
                              </div>
                              {filteredPartners.length > 0 && !selectedPartner && (
                                <div className="absolute z-20 top-full left-0 w-full mt-2 bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden animate-fade-in">
                                   {filteredPartners.map(p => (
                                     <button key={p.id} onClick={() => { setSelectedPartner(p); setPartnerSearch(''); }} className="w-full p-5 flex items-center hover:bg-atp-blue/5 transition-colors border-b last:border-0 border-gray-50">
                                        <img src={p.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.full_name)}&background=000033&color=fff`} className="w-10 h-10 rounded-xl mr-4" />
                                        <div className="text-left"><p className="font-black text-atp-dark text-sm uppercase italic">{p.full_name}</p><p className="text-[9px] font-bold text-gray-400 uppercase">Q{p.court_class} • TÍTULO: {p.club_title || 'N/D'}</p></div>
                                        <ChevronRight size={16} className="ml-auto text-atp-blue opacity-50" />
                                     </button>
                                   ))}
                                </div>
                              )}
                           </div>
                           {selectedPartner && <InfoCard p={selectedPartner} title="Dados do Parceiro Selecionado" />}
                        </div>
                      )}
                   </div>

                   <div className="flex gap-4 pt-6">
                      <button onClick={() => setRegStep('CHOICE')} className="flex-1 py-6 bg-gray-100 text-gray-500 rounded-[2rem] font-black uppercase text-xs tracking-widest hover:bg-gray-200 transition-all">Voltar</button>
                      <button 
                        onClick={() => { if(!clubTitle) {alert("Título Obrigatório"); return;} if(selectedModality === 'DUPLAS' && !selectedPartner) {alert("Selecione um parceiro"); return;} setRegStep('CONFIRM'); }}
                        className="flex-[2] py-6 bg-atp-blue text-white rounded-[2rem] font-black uppercase text-xs tracking-[0.3em] shadow-xl hover:bg-atp-dark transition-all flex items-center justify-center"
                      >
                         REVISAR INSCRIÇÃO <ArrowRight className="ml-3" size={18}/>
                      </button>
                   </div>
                </div>
              ) : (
                <div className="animate-fade-in space-y-8">
                   <div className="bg-atp-dark text-white rounded-[3rem] p-10 shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-8 opacity-10"><Info size={80}/></div>
                      <h4 className="text-atp-blue text-[10px] font-black uppercase tracking-[0.5em] mb-8">Resumo da Inscrição</h4>
                      
                      <div className="space-y-6">
                         <div className="flex justify-between border-b border-white/10 pb-4">
                           <span className="text-xs text-gray-400 font-bold uppercase">Torneio</span>
                           <span className="text-sm font-black uppercase italic">{selectedTournament.name}</span>
                         </div>
                         <div className="flex justify-between border-b border-white/10 pb-4">
                           <span className="text-xs text-gray-400 font-bold uppercase">Modalidade</span>
                           <span className="text-sm font-black uppercase italic text-atp-yellow">{selectedModality}</span>
                         </div>
                         <div className="flex justify-between border-b border-white/10 pb-4">
                           <span className="text-xs text-gray-400 font-bold uppercase">Titular</span>
                           <span className="text-sm font-black uppercase italic">{currentUser.full_name}</span>
                         </div>
                         <div className="flex justify-between border-b border-white/10 pb-4">
                           <span className="text-xs text-gray-400 font-bold uppercase">Título Clube</span>
                           <span className="text-sm font-black uppercase italic">{clubTitle}</span>
                         </div>
                         {selectedModality === 'DUPLAS' && selectedPartner && (
                           <div className="flex justify-between border-b border-white/10 pb-4">
                             <span className="text-xs text-gray-400 font-bold uppercase">Parceiro</span>
                             <span className="text-sm font-black uppercase italic">{selectedPartner.full_name}</span>
                           </div>
                         )}
                      </div>
                   </div>

                   <div className="flex gap-4">
                      <button onClick={() => setRegStep('FORM')} className="flex-1 py-6 bg-gray-100 text-gray-500 rounded-[2rem] font-black uppercase text-xs tracking-widest hover:bg-gray-200 transition-all">Ajustar Dados</button>
                      <button 
                        onClick={handleFinalSubmit} 
                        disabled={isRegistering}
                        className="flex-[2] py-6 bg-green-500 text-white rounded-[2rem] font-black uppercase text-xs tracking-[0.3em] shadow-xl hover:bg-green-600 transition-all flex items-center justify-center"
                      >
                         {isRegistering ? <Loader2 className="animate-spin" size={24} /> : <>CONFIRMAR TUDO <CheckCircle className="ml-3" size={18}/></>}
                      </button>
                   </div>
                </div>
              )}
           </div>
         </div>
       )}
    </div>
  );
};

export default TournamentRegistration;
