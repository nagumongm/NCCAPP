
import React, { useState, useEffect, useMemo } from 'react';
import { Tournament, Player, Registration } from '../types';
import { CheckCircle, Trophy, User, Users, X, ChevronRight, Loader2, Star, Search, ArrowRight, Info, Hash, ArrowLeft, Mail, Phone, Calendar } from 'lucide-react';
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
  
  const [regStep, setRegStep] = useState<'CHOICE' | 'FORM' | 'CONFIRM'>('CHOICE');
  const [selectedModality, setSelectedModality] = useState<'SIMPLES' | 'DUPLAS' | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  
  const [mainPlayerSearch, setMainPlayerSearch] = useState('');
  const [selectedMainPlayer, setSelectedMainPlayer] = useState<Player | null>(null);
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
    const { data } = await supabase.from('profiles').select('*').order('points', { ascending: false });
    if (data) setPlayers(data as Player[]);
  };

  const getRanking = (id: string) => {
    const index = players.findIndex(p => p.id === id);
    return index !== -1 ? `#${index + 1}` : 'N/D';
  };

  const filteredPartners = useMemo(() => {
    if (!partnerSearch || partnerSearch.length < 2) return [];
    return players.filter(p => 
      (p.full_name.toLowerCase().includes(partnerSearch.toLowerCase()) ||
      (p.club_title && p.club_title.toLowerCase().includes(partnerSearch.toLowerCase()))) &&
      p.id !== currentUser.id
    ).slice(0, 5);
  }, [partnerSearch, players]);

  const handleStartReg = (tournament: Tournament) => {
    setSelectedTournament(tournament);
    setRegStep('CHOICE');
  };

  const handleSelectModality = (modality: 'SIMPLES' | 'DUPLAS') => {
    setSelectedModality(modality);
    setSelectedMainPlayer(currentUser);
    setRegStep('FORM');
  };

  const handleFinalSubmit = async () => {
    if (!selectedTournament || !selectedMainPlayer) return;
    setIsRegistering(true);

    try {
      // 1. CHECAGEM REAL-TIME NO BANCO NO MOMENTO DO CLIQUE
      const { data: existingReg, error: checkError } = await supabase
        .from('registrations')
        .select('*')
        .eq('tournament_id', selectedTournament.id)
        .eq('player_id', selectedMainPlayer.id)
        .maybeSingle();

      if (checkError) throw checkError;

      if (existingReg) {
        const formattedDate = new Date(existingReg.created_at).toLocaleDateString('pt-BR');
        const confirmReplace = window.confirm(
          `SISTEMA NCC: Já existe uma inscrição realizada em ${formattedDate}.\n\nDeseja CANCELAR o registro anterior e SUBSTITUIR por este novo?`
        );

        if (!confirmReplace) {
          setIsRegistering(false);
          return;
        }

        // Deletar anterior antes de inserir novo
        const { error: delError } = await supabase.from('registrations').delete().eq('id', existingReg.id);
        if (delError) throw delError;
      }

      // 2. SALVAMENTO DA NOVA INSCRIÇÃO
      const payload: any = {
        id: crypto.randomUUID(),
        tournament_id: selectedTournament.id,
        player_id: selectedMainPlayer.id,
        modality: selectedModality,
        club_title: selectedMainPlayer.club_title || 'N/D',
        created_at: new Date().toISOString()
      };
      
      if (selectedModality === 'DUPLAS' && selectedPartner) {
        payload.partner_id = selectedPartner.id;
      }
      
      const { error: insError } = await supabase.from('registrations').insert(payload);
      if (insError) throw insError;
      
      await fetchRegistrations();
      setShowSuccess(true);
      setTimeout(() => { setShowSuccess(false); resetState(); }, 3000);
    } catch (err: any) {
      alert("Erro NCC: " + err.message);
    } finally {
      setIsRegistering(false);
    }
  };

  const resetState = () => {
    setSelectedTournament(null);
    setRegStep('CHOICE');
    setSelectedModality(null);
    setSelectedMainPlayer(null);
    setSelectedPartner(null);
  };

  // FICHA TÉCNICA COMPLETA - Recuperada conforme pedido
  const FullPlayerCard = ({ p, label, isPartner = false }: { p: Player, label: string, isPartner?: boolean }) => (
    <div className={`bg-white border-2 rounded-[2rem] p-6 text-left animate-fade-in shadow-xl relative overflow-hidden group ${isPartner ? 'border-atp-dark/10' : 'border-atp-blue/20'}`}>
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition-transform"><User size={64}/></div>
      <p className="text-atp-blue text-[10px] font-black uppercase tracking-[0.3em] mb-4">{label}</p>
      
      <div className="flex items-center gap-5 mb-6">
        <img 
          src={p.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.full_name)}&background=000033&color=fff`} 
          className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-md bg-gray-100" 
        />
        <div>
          <h4 className="font-black text-atp-dark uppercase italic text-xl leading-none">{p.full_name}</h4>
          <div className="flex items-center gap-3 mt-2">
             <span className="bg-atp-dark text-white text-[10px] font-black px-3 py-1 rounded italic">Q{p.court_class}</span>
             <span className="text-atp-blue text-[11px] font-bold uppercase tracking-widest">{p.category}</span>
             <span className="text-atp-dark text-[11px] font-black uppercase">RANK {getRanking(p.id)}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-gray-100 pt-5">
        <div className="flex items-center text-xs font-bold text-gray-500 truncate"><Mail size={14} className="mr-3 text-atp-blue" /> {p.email}</div>
        <div className="flex items-center text-xs font-bold text-gray-500"><Phone size={14} className="mr-3 text-atp-blue" /> {p.phone || 'N/D'}</div>
        <div className="flex items-center text-xs font-black text-atp-dark uppercase"><Hash size={14} className="mr-3 text-atp-blue" /> TÍTULO: <span className="ml-1 text-atp-blue">{p.club_title || 'N/D'}</span></div>
        <div className="flex items-center text-xs font-bold text-gray-500"><Calendar size={14} className="mr-3 text-atp-blue" /> {new Date().getFullYear() - new Date(p.birth_date).getFullYear()} ANOS</div>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto w-full pb-20">
       {!selectedTournament ? (
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
           {tournaments.filter(t => t.status === 'ABERTA').map(tournament => {
             const registered = userRegistrations.some(r => r.tournament_id === tournament.id);
             return (
               <button 
                 key={tournament.id} 
                 onClick={() => handleStartReg(tournament)}
                 className="group relative w-full p-10 rounded-[3rem] text-left transition-all bg-white border-b-[10px] border-atp-yellow shadow-xl hover:shadow-2xl hover:-translate-y-2 overflow-hidden"
               >
                  <div className="absolute bottom-0 right-0 p-6 opacity-5"><Trophy size={140}/></div>
                  <div className="relative z-10">
                    <div className="flex justify-between items-start mb-6">
                      <div className="p-4 bg-atp-dark text-white rounded-[1.5rem] shadow-lg"><Star size={24} className={registered ? 'text-atp-blue' : 'text-atp-yellow'} /></div>
                      {registered && <div className="bg-atp-blue text-white px-4 py-1.5 rounded-xl font-black text-[10px] uppercase shadow-lg animate-pulse">JÁ INSCRITO</div>}
                    </div>
                    <h3 className="text-3xl font-black text-atp-dark uppercase italic leading-none mb-4">{tournament.name}</h3>
                    <p className="text-atp-blue font-black text-[10px] uppercase tracking-[0.2em] mb-1">INSCRIÇÕES ABERTAS</p>
                    <div className="flex items-center text-gray-400 font-bold text-xs uppercase">
                      Início: {new Date(tournament.start_date).toLocaleDateString()}
                      <ChevronRight className="ml-auto text-atp-blue group-hover:translate-x-2 transition-transform" size={24} />
                    </div>
                  </div>
               </button>
             );
           })}
         </div>
       ) : (
         <div className="animate-fade-in space-y-8">
            {/* Header Linear Luxuoso */}
            <div className="bg-atp-dark p-8 rounded-[2.5rem] text-white flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 right-0 p-4 opacity-10"><Star size={80}/></div>
               <div className="flex items-center gap-6 relative z-10">
                  <button onClick={resetState} className="p-3 bg-white/10 rounded-2xl hover:bg-white/20 transition-all"><ArrowLeft size={24}/></button>
                  <div>
                    <h2 className="text-2xl font-black uppercase italic leading-none">{selectedTournament.name}</h2>
                    <p className="text-atp-blue text-[10px] font-black uppercase tracking-[0.4em] mt-1">NIPPON TOUR REGISTRATION</p>
                  </div>
               </div>
               <div className="flex gap-2 relative z-10">
                  <div className={`h-2 w-10 rounded-full ${regStep === 'CHOICE' ? 'bg-atp-yellow' : 'bg-white/20'}`}></div>
                  <div className={`h-2 w-10 rounded-full ${regStep === 'FORM' ? 'bg-atp-yellow' : 'bg-white/20'}`}></div>
                  <div className={`h-2 w-10 rounded-full ${regStep === 'CONFIRM' ? 'bg-atp-yellow' : 'bg-white/20'}`}></div>
               </div>
            </div>

            {showSuccess ? (
              <div className="bg-white rounded-[3.5rem] p-20 text-center shadow-2xl animate-bounce border border-green-100">
                <div className="w-24 h-24 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto mb-8 shadow-xl"><CheckCircle size={56} /></div>
                <h3 className="text-3xl font-black text-atp-dark uppercase italic">Inscrição Efetuada!</h3>
                <p className="text-gray-400 font-bold uppercase text-[10px] mt-2 tracking-widest">Sua ficha técnica foi processada com sucesso.</p>
              </div>
            ) : regStep === 'CHOICE' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <button onClick={() => handleSelectModality('SIMPLES')} className="group bg-white p-12 rounded-[3.5rem] border-2 border-transparent hover:border-atp-blue shadow-xl transition-all flex flex-col items-center">
                   <div className="p-8 bg-atp-blue/5 rounded-3xl text-atp-blue mb-8 group-hover:scale-110 transition-transform shadow-sm"><User size={64} /></div>
                   <span className="text-3xl font-black text-atp-dark uppercase italic">Simples</span>
                   <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mt-4">Competição Individual</p>
                </button>
                <button onClick={() => handleSelectModality('DUPLAS')} className="group bg-white p-12 rounded-[3.5rem] border-2 border-transparent hover:border-atp-dark shadow-xl transition-all flex flex-col items-center">
                   <div className="p-8 bg-atp-dark/5 rounded-3xl text-atp-dark mb-8 group-hover:scale-110 transition-transform shadow-sm"><Users size={64} /></div>
                   <span className="text-3xl font-black text-atp-dark uppercase italic">Duplas</span>
                   <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest mt-4">Equipe Nippon Spirit</p>
                </button>
              </div>
            ) : regStep === 'FORM' ? (
              <div className="bg-white rounded-[3.5rem] p-10 md:p-14 shadow-2xl space-y-12 border border-gray-50">
                 {/* Titular Completo */}
                 <div className="space-y-6">
                    <label className="text-[11px] font-black text-gray-400 uppercase tracking-widest ml-2">1. Identificação do Tenista Titular</label>
                    <FullPlayerCard p={currentUser} label="Ficha Técnica Confirmada" />
                 </div>

                 {/* Parceiro Completo se Duplas */}
                 {selectedModality === 'DUPLAS' && (
                   <div className="space-y-6 pt-10 border-t border-gray-100 animate-fade-in">
                      <label className="text-[11px] font-black text-atp-blue uppercase tracking-widest ml-2">2. Buscar Parceiro NCC</label>
                      <div className="relative">
                         <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-atp-blue" size={24} />
                         <input 
                           type="text" 
                           value={selectedPartner ? selectedPartner.full_name : partnerSearch} 
                           onChange={(e) => { setPartnerSearch(e.target.value); setSelectedPartner(null); }} 
                           className="w-full bg-gray-50 border-2 border-transparent focus:border-atp-blue/20 p-6 pl-16 rounded-[2rem] outline-none font-black text-xl text-atp-dark transition-all shadow-inner" 
                           placeholder="DIGITE NOME OU TÍTULO..." 
                         />
                         {selectedPartner && <button onClick={() => setSelectedPartner(null)} className="absolute right-6 top-1/2 -translate-y-1/2 p-2 hover:bg-red-50 text-red-400 rounded-full"><X size={24}/></button>}
                      </div>
                      
                      {filteredPartners.length > 0 && !selectedPartner && (
                        <div className="bg-white rounded-[2.5rem] shadow-2xl border border-gray-100 overflow-hidden divide-y divide-gray-50">
                           {filteredPartners.map(p => (
                             <button key={p.id} onClick={() => { setSelectedPartner(p); setPartnerSearch(''); }} className="w-full p-6 flex items-center hover:bg-atp-blue/5 text-left group">
                                <img src={p.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.full_name)}&background=000033&color=fff`} className="w-14 h-14 rounded-2xl mr-5 object-cover shadow-sm" />
                                <div className="flex-1">
                                  <p className="font-black text-atp-dark text-base uppercase italic leading-none">{p.full_name}</p>
                                  <p className="text-[11px] font-bold text-gray-400 uppercase mt-1">RANK {getRanking(p.id)} • TÍTULO {p.club_title}</p>
                                </div>
                                <ChevronRight size={20} className="text-atp-blue opacity-0 group-hover:opacity-100 transition-all" />
                             </button>
                           ))}
                        </div>
                      )}
                      {selectedPartner && <FullPlayerCard p={selectedPartner} label="Parceiro de Equipe Selecionado" isPartner={true} />}
                   </div>
                 )}

                 <div className="flex flex-col md:flex-row gap-6 pt-6">
                    <button onClick={() => setRegStep('CHOICE')} className="flex-1 py-6 bg-gray-100 text-gray-500 rounded-[2.5rem] font-black uppercase text-xs tracking-widest hover:bg-gray-200">Mudar Modalidade</button>
                    <button 
                      onClick={() => { if(selectedModality === 'DUPLAS' && !selectedPartner) return alert("Selecione seu parceiro para prosseguir."); setRegStep('CONFIRM'); }}
                      className="flex-[2] py-6 bg-atp-blue text-white rounded-[2.5rem] font-black uppercase text-xs tracking-[0.4em] shadow-xl hover:bg-atp-dark flex items-center justify-center transform active:scale-95 transition-all"
                    >
                       AVANÇAR PARA REVISÃO <ArrowRight className="ml-3" size={20}/>
                    </button>
                 </div>
              </div>
            ) : (
              <div className="animate-fade-in space-y-8">
                 <div className="bg-white rounded-[3.5rem] p-10 md:p-16 shadow-2xl border-t-[12px] border-atp-blue text-left relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-10 opacity-5"><Info size={120}/></div>
                    <h4 className="text-atp-blue text-[11px] font-black uppercase tracking-[0.6em] mb-12 border-b pb-6">Conferência de Dados Finais</h4>
                    
                    <div className="space-y-6">
                       <div className="flex justify-between items-center border-b border-gray-50 pb-5">
                         <span className="text-xs text-gray-400 font-black uppercase tracking-widest">Modalidade Selecionada</span>
                         <span className="text-2xl font-black uppercase italic text-atp-blue">{selectedModality}</span>
                       </div>
                       <div className="flex justify-between items-center border-b border-gray-50 pb-5">
                         <span className="text-xs text-gray-400 font-black uppercase tracking-widest">Tenista Titular</span>
                         <span className="text-2xl font-black uppercase italic text-atp-dark">{selectedMainPlayer?.full_name}</span>
                       </div>
                       <div className="flex justify-between items-center border-b border-gray-50 pb-5">
                         <span className="text-xs text-gray-400 font-black uppercase tracking-widest">Ranking / Título</span>
                         <span className="text-2xl font-black uppercase italic text-atp-blue">{getRanking(selectedMainPlayer?.id || '')} | {selectedMainPlayer?.club_title || 'N/D'}</span>
                       </div>
                       {selectedModality === 'DUPLAS' && (
                         <div className="flex justify-between items-center border-b border-gray-50 pb-5">
                           <span className="text-xs text-gray-400 font-black uppercase tracking-widest">Parceiro de Equipe</span>
                           <span className="text-2xl font-black uppercase italic text-atp-dark">{selectedPartner?.full_name}</span>
                         </div>
                       )}
                    </div>

                    <div className="mt-12 bg-atp-blue/5 p-6 rounded-[2rem] flex gap-4 items-center">
                       <div className="p-3 bg-atp-blue text-white rounded-xl"><Info size={24}/></div>
                       <p className="text-[11px] font-bold text-atp-blue uppercase leading-relaxed">
                          AO FINALIZAR, SUA INSCRIÇÃO SERÁ VALIDADA NO BANCO DE DADOS DO NIPPON COUNTRY CLUB. CASO JÁ EXISTA UM CADASTRO NESTE TORNEIO, ELE SERÁ SUBSTITUÍDO.
                       </p>
                    </div>
                 </div>

                 <div className="flex flex-col md:flex-row gap-6 pb-20">
                    <button onClick={() => setRegStep('FORM')} className="flex-1 py-7 bg-gray-100 text-gray-500 rounded-[2.5rem] font-black uppercase text-xs tracking-widest hover:bg-gray-200">Ajustar Ficha</button>
                    <button 
                      onClick={handleFinalSubmit} 
                      disabled={isRegistering}
                      className="flex-[3] py-7 bg-green-500 text-white rounded-[2.5rem] font-black uppercase text-xs tracking-[0.5em] shadow-2xl hover:bg-green-600 flex items-center justify-center transform active:scale-95 transition-all"
                    >
                       {isRegistering ? <Loader2 className="animate-spin" size={28} /> : <>EFETUAR INSCRIÇÃO <CheckCircle className="ml-4" size={24}/></>}
                    </button>
                 </div>
              </div>
            )}
         </div>
       )}
    </div>
  );
};

export default TournamentRegistration;
