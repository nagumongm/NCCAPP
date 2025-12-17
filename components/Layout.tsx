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

  // Menu items based on ATP order
  const menuItems = [
    { label: 'RESULTADOS', view: 'dashboard', adminOnly: false },
    { label: 'H2H', view: 'h2h', adminOnly: false },
    { label: 'TENISTAS', view: 'profile', adminOnly: false },
    { label: 'INSCRIÇÕES', view: 'tournaments', adminOnly: false },
    { label: 'NOTÍCIAS', view: 'news', adminOnly: false },
    { label: 'CONTROLE', view: 'admin_players', adminOnly: true },
  ];

  const handleNavigate = (view: string) => {
    onNavigate(view);
    setIsMobileMenuOpen(false);
    setIsSearchOpen(false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Buscando por: ${searchQuery} (Funcionalidade demonstrativa)`);
    setIsSearchOpen(false);
    setSearchQuery('');
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5] flex flex-col font-sans">
      {/* ATP Style Header - High Fidelity */}
      <header className="bg-atp-dark text-white sticky top-0 z-50 shadow-2xl relative">
        {/* Top Accent Line */}
        <div className="h-1 w-full bg-gradient-to-r from-[#002865] via-atp-blue to-[#002865]"></div>

        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-stretch h-[60px]">
            
            {/* Logo Section */}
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
                <span className="font-black text-xl md:text-2xl tracking-tighter italic leading-none text-white font-sans">
                  NIPPON
                </span>
                <span className="text-[8px] md:text-[9px] font-black tracking-[0.25em] text-atp-blue uppercase leading-none mt-[2px] ml-[2px]">
                  COUNTRY CLUB
                </span>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className={`hidden lg:flex space-x-0 h-full items-center flex-1 ${isSearchOpen ? 'opacity-0 pointer-events-none' : 'opacity-100'} transition-opacity duration-200`}>
              {menuItems.map((item) => {
                if (item.adminOnly && currentUser?.role !== UserRole.ADMIN) return null;
                
                const isActive = currentView === item.view;
                return (
                  <button
                    key={item.view}
                    onClick={() => handleNavigate(item.view)}
                    className={`
                      h-full px-4 xl:px-5 flex items-center justify-center 
                      text-[12px] xl:text-[13px] font-black tracking-widest uppercase 
                      transition-all duration-300 relative group
                      ${isActive 
                        ? 'text-white bg-[#1a1a4b]' 
                        : 'text-gray-200 hover:text-atp-blue hover:bg-[#0c0c3b]'}
                    `}
                  >
                    {item.label}
                    <div className={`
                        absolute bottom-0 left-0 w-full h-[4px] bg-atp-blue transform transition-transform duration-300 origin-left
                        ${isActive ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'}
                    `}></div>
                  </button>
                );
              })}
            </nav>

            {/* Right Side: Search & Profile */}
            <div className="flex items-center h-full relative z-20">
              
              {/* Search Icon */}
              <div className="h-full flex items-center border-l border-white/10 px-2 md:px-4">
                 <button 
                    onClick={() => setIsSearchOpen(!isSearchOpen)}
                    className={`
                        p-2 rounded-full transition-all duration-300
                        ${isSearchOpen ? 'bg-atp-blue text-white rotate-90' : 'text-white hover:text-atp-blue'}
                    `}
                 >
                    {isSearchOpen ? <X size={20} /> : <Search size={20} />}
                 </button>
              </div>

              {/* User Profile - Desktop */}
              {currentUser && (
                <div className="hidden md:flex items-center pl-4 md:pl-5 border-l border-white/10 h-full">
                   <div 
                      className="flex items-center group cursor-pointer" 
                      onClick={() => handleNavigate('profile')}
                   >
                      <div className="text-right mr-3">
                         <p className="text-[10px] text-atp-blue font-bold uppercase tracking-widest leading-tight">
                           {currentUser.role === UserRole.ADMIN ? 'ADMIN' : `RANK #${currentUser.court_class * 10 - 5}`}
                         </p>
                         <p className="text-sm font-bold text-white leading-tight group-hover:text-atp-blue transition-colors truncate max-w-[100px]">
                           {currentUser.full_name.split(' ')[0]}
                         </p>
                      </div>
                      <div className="w-8 h-8 rounded-full bg-gray-700 border-2 border-transparent group-hover:border-atp-blue overflow-hidden transition-all">
                          <img src={currentUser.avatar_url} alt="User" className="w-full h-full object-cover" />
                      </div>
                   </div>
                   
                   <button 
                     onClick={onLogout}
                     className="ml-4 text-gray-400 hover:text-red-500 transition-colors"
                     title="Sair"
                   >
                     <LogOut size={16} />
                   </button>
                </div>
              )}

              {/* Mobile Hamburger */}
              <div className="lg:hidden flex items-center pl-2 md:pl-4 border-l border-white/10 h-full">
                <button 
                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
                    className="text-white p-2 hover:text-atp-blue transition-colors"
                >
                    {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Search Overlay Bar */}
        <div className={`
            absolute top-[60px] left-0 w-full bg-[#000044] border-t border-white/10 shadow-xl overflow-hidden transition-all duration-300 ease-in-out
            ${isSearchOpen ? 'max-h-20 opacity-100' : 'max-h-0 opacity-0'}
        `}>
            <div className="max-w-[1400px] mx-auto px-4 h-20 flex items-center">
                <form onSubmit={handleSearchSubmit} className="w-full relative flex items-center">
                    <Search className="absolute left-0 text-atp-blue" size={20} />
                    <input 
                        type="text" 
                        autoFocus={isSearchOpen}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="BUSCAR..."
                        className="w-full bg-transparent border-b-2 border-gray-600 focus:border-atp-blue text-white text-lg md:text-xl px-8 md:px-10 py-2 outline-none font-bold placeholder-gray-500 uppercase tracking-wide"
                    />
                    <button 
                        type="submit"
                        className="absolute right-0 bg-atp-blue text-white px-4 py-1 rounded text-[10px] md:text-xs font-bold uppercase tracking-widest hover:bg-blue-400 transition-colors"
                    >
                        Buscar
                    </button>
                </form>
            </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-[#000033] border-t border-white/10 animate-fade-in absolute w-full z-40 shadow-2xl">
            <div className="px-0 py-0">
              {menuItems.map((item) => {
                if (item.adminOnly && currentUser?.role !== UserRole.ADMIN) return null;
                 const isActive = currentView === item.view;
                 return (
                  <button
                    key={item.view}
                    onClick={() => handleNavigate(item.view)}
                    className={`flex items-center justify-between w-full text-left px-6 py-4 text-sm font-black uppercase tracking-widest border-l-[6px] transition-all ${
                      isActive 
                        ? 'border-atp-blue bg-white/5 text-white' 
                        : 'border-transparent text-gray-400 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {item.label}
                    <ChevronRight size={16} className={`${isActive ? 'text-atp-blue' : 'text-gray-600'}`} />
                  </button>
                 );
              })}
              
              <div className="border-t border-white/5 p-4 bg-[#000022]">
                 <div className="flex items-center mb-4">
                    <img src={currentUser?.avatar_url} className="w-10 h-10 rounded-full mr-3 border border-gray-600" alt=""/>
                    <div>
                        <p className="text-white font-bold">{currentUser?.full_name}</p>
                        <p className="text-xs text-atp-blue font-bold uppercase">Ranking #{currentUser?.court_class ? currentUser.court_class * 10 : '-'}</p>
                    </div>
                 </div>
                 <button 
                    onClick={onLogout}
                    className="flex w-full items-center justify-center px-4 py-3 text-white font-bold uppercase text-xs bg-red-600 hover:bg-red-500 rounded tracking-widest transition-colors"
                 >
                   <LogOut size={16} className="mr-2" /> Sair
                 </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1400px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-4 md:py-8 relative">
         {/* Breadcrumb / Page Title - Responsive */}
         <div className="mb-6 md:mb-10 flex items-center transform translate-y-[-10px] opacity-0 animate-fade-in" style={{animationDelay: '0.1s'}}>
            <div className="h-8 md:h-12 w-1.5 md:w-2 bg-atp-blue mr-3 md:mr-5 shadow-sm transform -skew-x-12"></div>
            <div>
               <h2 className="text-2xl md:text-4xl font-black text-atp-dark uppercase italic tracking-tighter leading-none">
                 {menuItems.find(i => i.view === currentView)?.label || 'DASHBOARD'}
               </h2>
               <div className="flex items-center mt-1">
                 <span className="text-[9px] md:text-[10px] font-black text-white bg-atp-dark px-2 py-0.5 uppercase tracking-widest mr-2">NCC Tour</span>
                 <p className="text-[10px] md:text-xs font-bold text-gray-500 uppercase tracking-widest">Temporada 2025</p>
               </div>
            </div>
         </div>
         
         <div className="transform translate-y-[-10px] opacity-0 animate-fade-in pb-12" style={{animationDelay: '0.2s'}}>
            {children}
         </div>
      </main>

      {/* COMPACT FOOTER - Updated per request */}
      <footer className="bg-[#000022] text-white py-4 mt-auto border-t-[4px] border-atp-blue z-10 relative">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-3 md:gap-0">
             
             {/* Left: Brand & Copyright */}
             <div className="flex items-center">
                <div className="font-black text-xl italic tracking-tighter text-white mr-2">NIPPON</div>
                <div className="h-4 w-px bg-gray-600 mx-2"></div>
                <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold">
                    © {new Date().getFullYear()} Country Club Tennis
                </p>
             </div>
             
             {/* Right: Compact Links */}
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