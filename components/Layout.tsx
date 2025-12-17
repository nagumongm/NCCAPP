
import React, { useState } from 'react';
import { UserRole, Player } from '../types';
import { Menu, X, LogOut, Search, ChevronRight } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentUser: Player | null;
  currentView: string;
  onNavigate: (view: string) => void;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ children, currentUser, currentView, onNavigate, onLogout }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Menu items updated for players_list
  const menuItems = [
    { label: 'RESULTADOS', view: 'dashboard', adminOnly: false },
    { label: 'H2H', view: 'h2h', adminOnly: false },
    { label: 'TENISTAS', view: 'players_list', adminOnly: false },
    { label: 'INSCRIÇÕES', view: 'tournaments', adminOnly: false },
    { label: 'NOTÍCIAS', view: 'news', adminOnly: false },
    { label: 'CONTROLE', view: 'admin_players', adminOnly: true },
  ];

  const handleNavigate = (view: string) => {
    onNavigate(view);
    setIsMobileMenuOpen(false);
    setIsSearchOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] flex flex-col font-sans">
      <header className="bg-atp-dark text-white sticky top-0 z-50 shadow-2xl relative">
        <div className="h-1 w-full bg-gradient-to-r from-[#002865] via-atp-blue to-[#002865]"></div>

        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-stretch h-[60px]">
            
            <div 
              className="flex items-center cursor-pointer flex-shrink-0 group mr-4 md:mr-12 relative z-20" 
              onClick={() => handleNavigate('dashboard')}
            >
              <div className="relative mr-2 md:mr-3">
                 <div className="w-8 h-8 md:w-9 md:h-9 bg-white transform -skew-x-12 flex items-center justify-center shadow-[0_0_15px_rgba(0,175,240,0.3)] overflow-hidden">
                    <div className="absolute w-[150%] h-[30%] bg-atp-dark rotate-45 top-[15%] -right-[30%]"></div>
                    <span className="text-atp-dark font-black text-lg md:text-xl italic transform skew-x-12 relative z-10 left-[1px]">N</span>
                 </div>
              </div>
              <div className="flex flex-col justify-center h-full pt-1">
                <span className="font-black text-xl md:text-2xl tracking-tighter italic leading-none text-white">NIPPON</span>
                <span className="text-[8px] md:text-[9px] font-black tracking-[0.25em] text-atp-blue uppercase leading-none mt-[2px] ml-[2px]">COUNTRY CLUB</span>
              </div>
            </div>

            <nav className={`hidden lg:flex space-x-0 h-full items-center flex-1 ${isSearchOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'} transition-opacity duration-200`}>
              {menuItems.map((item) => {
                if (item.adminOnly && currentUser?.role !== UserRole.ADMIN) return null;
                const isActive = currentView === item.view || (item.view === 'players_list' && currentView === 'player_detail');
                return (
                  <button
                    key={item.view}
                    onClick={() => handleNavigate(item.view)}
                    className={`h-full px-5 flex items-center justify-center text-[12px] font-black tracking-widest uppercase transition-all duration-300 relative group ${isActive ? 'text-white bg-[#1a1a4b]' : 'text-gray-200 hover:text-atp-blue hover:bg-[#0c0c3b]'}`}
                  >
                    {item.label}
                    <div className={`absolute bottom-0 left-0 w-full h-[4px] bg-atp-blue transform transition-transform duration-300 origin-left ${isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}`}></div>
                  </button>
                );
              })}
            </nav>

            <div className="flex items-center h-full relative z-20">
              <div className="h-full flex items-center border-l border-white/10 px-4">
                 <button onClick={() => setIsSearchOpen(!isSearchOpen)} className={`p-2 rounded-full transition-all duration-300 ${isSearchOpen ? 'bg-atp-blue text-white rotate-90' : 'text-white hover:text-atp-blue'}`}>
                    {isSearchOpen ? <X size={20} /> : <Search size={20} />}
                 </button>
              </div>

              {currentUser && (
                <div className="hidden md:flex items-center pl-5 border-l border-white/10 h-full">
                   <div className="flex items-center group cursor-pointer" onClick={() => handleNavigate('players_list')}>
                      <div className="text-right mr-3">
                         <p className="text-[10px] text-atp-blue font-bold uppercase tracking-widest leading-tight">PERFIL</p>
                         <p className="text-sm font-bold text-white leading-tight group-hover:text-atp-blue transition-colors truncate max-w-[100px]">{currentUser.full_name.split(' ')[0]}</p>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-gray-700 border-2 border-transparent group-hover:border-atp-blue overflow-hidden transition-all">
                          <img src={currentUser.avatar_url} alt="User" className="w-full h-full object-cover" />
                      </div>
                   </div>
                   <button onClick={onLogout} className="ml-4 text-gray-400 hover:text-red-500 transition-colors" title="Sair"><LogOut size={16} /></button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1400px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 relative">
         <div className="mb-10 flex items-center transform translate-y-[-10px] opacity-0 animate-fade-in" style={{animationDelay: '0.1s'}}>
            <div className="h-12 w-2 bg-atp-blue mr-5 shadow-sm transform -skew-x-12"></div>
            <div>
               <h2 className="text-4xl font-black text-atp-dark uppercase italic tracking-tighter leading-none">
                 {menuItems.find(i => i.view === currentView)?.label || 'DASHBOARD'}
               </h2>
               <div className="flex items-center mt-1">
                 <span className="text-[10px] font-black text-white bg-atp-dark px-2 py-0.5 uppercase tracking-widest mr-2">NCC Tour</span>
                 <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Temporada 2025</p>
               </div>
            </div>
         </div>
         
         <div className="transform translate-y-[-10px] opacity-0 animate-fade-in pb-12" style={{animationDelay: '0.2s'}}>
            {children}
         </div>
      </main>

      <footer className="bg-[#000022] text-white py-4 mt-auto border-t-[4px] border-atp-blue z-10 relative">
        <div className="max-w-[1400px] mx-auto px-8">
          <div className="flex justify-between items-center">
             <div className="flex items-center">
                <div className="font-black text-xl italic tracking-tighter text-white mr-2">NIPPON</div>
                <div className="h-4 w-px bg-gray-600 mx-2"></div>
                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">© {new Date().getFullYear()} Country Club Tennis</p>
             </div>
             <div className="flex space-x-6 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                 <a href="#" className="hover:text-white transition-colors">Termos</a>
                 <a href="#" className="hover:text-white transition-colors">Privacidade</a>
                 <a href="#" className="hover:text-white transition-colors">Cookies</a>
             </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;
