import { useState } from 'react';
import { Gamepad2, User, Trophy, Menu, X, Sparkles } from 'lucide-react';
import { User as UserType } from '../types';

interface NavbarProps {
  user: UserType | null;
  onNavigate: (view: 'home' | 'catalog' | 'blog' | 'faq' | 'dashboard' | 'contact' | 'legal') => void;
  activeView: string;
  onOpenLogin: () => void;
  onLogout: () => void;
}

export default function Navbar({ user, onNavigate, activeView, onOpenLogin, onLogout }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { label: 'Play Arcade', id: 'catalog' },
    { label: 'Blog', id: 'blog' },
    { label: 'FAQs', id: 'faq' },
    { label: 'Contact', id: 'contact' },
  ];

  // Calculate XP progress percentage
  const nextLevelXp = (user?.level || 1) * 1000;
  const currentLevelProgress = user ? (user.xp % 1000) : 0;
  const progressPercent = Math.min(100, Math.floor((currentLevelProgress / 1000) * 100));

  const handleNavClick = (viewId: any) => {
    onNavigate(viewId);
    setMobileMenuOpen(false);
  };

  return (
    <nav id="app-navbar" className="sticky top-0 z-50 bg-[#09090b]/90 border-b border-zinc-800 backdrop-blur-md shadow-none">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div 
            id="nav-logo" 
            className="flex items-center gap-2 cursor-pointer group"
            onClick={() => handleNavClick('home')}
          >
            <div className="w-8 h-8 bg-purple-600 rounded-sm flex items-center justify-center italic text-white font-black text-lg shadow-[0_0_10px_rgba(147,51,234,0.4)]">
              N
            </div>
            <span className="font-sans font-black tracking-tighter text-2xl text-white">
              ARCADE NEXUS<span className="text-purple-500">.</span>
            </span>
          </div>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                id={`nav-item-${item.id}`}
                onClick={() => handleNavClick(item.id as any)}
                className={`px-4 py-2 rounded-lg font-sans font-medium text-sm transition-all duration-200 cursor-pointer ${
                  activeView === item.id
                    ? 'text-white bg-zinc-900 border border-zinc-800'
                    : 'text-zinc-400 hover:text-white hover:bg-[#09090b]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Profile & Login Section */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <div id="nav-profile-widget" className="flex items-center gap-3">
                {/* Level Badge */}
                <div 
                  onClick={() => handleNavClick('dashboard')}
                  className="flex items-center gap-2 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-full cursor-pointer hover:border-purple-500 hover:bg-zinc-900/80 transition-all"
                >
                  <Trophy className="h-4 w-4 text-amber-400" />
                  <span className="text-xs font-mono font-medium text-zinc-300">
                    LVL <span className="text-amber-400 font-bold">{user.level}</span>
                  </span>
                  
                  {/* XP Bar */}
                  <div className="w-16 h-1.5 bg-zinc-800 rounded-full overflow-hidden ml-1 border border-zinc-700/50">
                    <div 
                      className="h-full bg-purple-600 rounded-full transition-all duration-300" 
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-purple-400 ml-1">
                    {progressPercent}%
                  </span>
                </div>

                {/* Avatar Badge */}
                <div 
                  onClick={() => handleNavClick('dashboard')}
                  className="flex items-center gap-2 cursor-pointer p-1 rounded-lg hover:bg-zinc-900 transition-all"
                >
                  <img 
                    src={user.avatar} 
                    alt={user.username} 
                    className="h-8 w-8 rounded-full border border-zinc-800 hover:border-purple-500 object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="flex flex-col text-left">
                    <span className="text-sm font-sans font-semibold text-zinc-200 hover:text-purple-400 leading-tight">
                      {user.username}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500 leading-none">
                      {user.xp} XP
                    </span>
                  </div>
                </div>

                <button 
                  onClick={onLogout}
                  className="text-xs font-sans text-zinc-500 hover:text-rose-400 px-2 py-1 hover:bg-rose-500/10 rounded border border-transparent hover:border-rose-500/20 transition-all cursor-pointer"
                >
                  Logout
                </button>
              </div>
            ) : (
              <button
                id="nav-btn-login"
                onClick={onOpenLogin}
                className="flex items-center gap-2 px-4 py-1.5 bg-purple-600 text-white text-xs font-bold rounded-full hover:bg-purple-500 transition-all cursor-pointer shadow-[0_0_15px_rgba(147,51,234,0.3)]"
              >
                <User className="h-3.5 w-3.5" />
                Player Login
              </button>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden flex items-center gap-2">
            {user && (
              <div 
                onClick={() => handleNavClick('dashboard')}
                className="flex items-center gap-1 px-2 py-0.5 bg-zinc-900 border border-zinc-800 rounded-full mr-2"
              >
                <span className="text-[10px] font-mono font-bold text-amber-400">L{user.level}</span>
                <div className="w-8 h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-600" style={{ width: `${progressPercent}%` }} />
                </div>
              </div>
            )}
            <button
              id="mobile-menu-toggle"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="text-zinc-400 hover:text-white p-1 rounded-md hover:bg-[#09090b] transition-colors"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div id="mobile-menu-drawer" className="md:hidden bg-[#050505] border-b border-zinc-800 px-4 pt-2 pb-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id as any)}
              className={`w-full text-left px-4 py-2.5 rounded-lg font-sans font-medium text-sm transition-all ${
                activeView === item.id
                  ? 'text-white bg-zinc-900 border border-zinc-800'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-900/50'
              }`}
            >
              {item.label}
            </button>
          ))}
          <hr className="border-zinc-800" />
          
          {user ? (
            <div className="pt-2 space-y-3">
              <div 
                onClick={() => handleNavClick('dashboard')}
                className="flex items-center gap-3 px-4 py-2 rounded-lg bg-zinc-900 cursor-pointer border border-zinc-800"
              >
                <img 
                  src={user.avatar} 
                  alt={user.username} 
                  className="h-10 w-10 rounded-full border border-purple-500/30"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <div className="text-sm font-semibold text-zinc-200">{user.username}</div>
                  <div className="text-xs font-mono text-purple-400">Level {user.level} • {user.xp} XP</div>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleNavClick('dashboard')}
                  className="flex-1 flex justify-center items-center gap-1 py-2 px-4 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-xs text-zinc-300 border border-zinc-850"
                >
                  <Trophy className="h-3.5 w-3.5 text-amber-400" /> Dashboard
                </button>
                <button
                  onClick={onLogout}
                  className="flex-1 py-2 px-4 rounded-lg bg-rose-950/20 border border-rose-900/30 hover:bg-rose-900/30 text-xs text-rose-400"
                >
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenLogin();
              }}
              className="w-full flex justify-center items-center gap-2 py-2.5 px-4 rounded-full bg-purple-600 text-white font-sans font-bold text-sm hover:bg-purple-500"
            >
              <User className="h-4 w-4" /> Player Login
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
