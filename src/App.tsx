import React, { useState, useEffect, useRef } from 'react';
import { 
  Gamepad2, Trophy, Star, Sparkles, Flame, Brain, BookOpen, 
  HelpCircle, ShieldCheck, Mail, ArrowRight, Bot, ChevronRight, Play, X, Award, AlertCircle 
} from 'lucide-react';

import { User, Game } from './types';
import { GAMES, BLOG_POSTS } from './data';

// Subcomponents
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import LoginModal from './components/LoginModal';
import AiCompanion from './components/AiCompanion';
import CatalogView from './components/CatalogView';
import DashboardView from './components/DashboardView';
import BlogView from './components/BlogView';
import ContactView from './components/ContactView';
import FaqView from './components/FaqView';
import LegalView from './components/LegalView';

// Playable Games
import NeonBounceGame from './components/NeonBounceGame';
import CosmicDodgerGame from './components/CosmicDodgerGame';
import GridQuestGame from './components/GridQuestGame';
import AiRpgGame from './components/AiRpgGame';

// Default guest profile
const DEFAULT_GUEST: User = {
  username: 'Guest Explorer',
  email: 'guest@arcadenexus.com',
  avatar: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=150&h=150&q=80',
  xp: 150,
  level: 1,
  favorites: ['neon-bounce'],
  recentlyPlayed: [],
  achievements: [],
  highScores: {}
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState<'home' | 'catalog' | 'blog' | 'faq' | 'dashboard' | 'contact' | 'legal'>('home');
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [notifications, setNotifications] = useState<{ id: string; title: string; desc: string; xp: number }[]>([]);

  // Sound generator ref for victory chords
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Load profile on start
  useEffect(() => {
    const cached = localStorage.getItem('nexus_gamer');
    if (cached) {
      try {
        setUser(JSON.parse(cached));
      } catch (e) {
        setUser(DEFAULT_GUEST);
      }
    } else {
      setUser(DEFAULT_GUEST);
    }
  }, []);

  // Save profile helper
  const saveUser = (updatedUser: User) => {
    setUser(updatedUser);
    localStorage.setItem('nexus_gamer', JSON.stringify(updatedUser));
  };

  // Sound synthesize victory chords
  const playVictoryChord = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const notes = [261.63, 329.63, 392.00, 523.25]; // C major chord
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + (idx * 0.1));
        
        gain.gain.setValueAtTime(0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + (idx * 0.1) + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.2);
      });
    } catch (e) {
      console.warn(e);
    }
  };

  // Unlock achievement handler
  const triggerUnlock = (achId: string) => {
    if (!user) return;
    if (user.achievements.includes(achId)) return;

    // Load achievement details
    const achievementsMap: Record<string, { title: string; desc: string; xp: number }> = {
      'first-play': { title: 'Arcade Rookie', desc: 'Launch and play any arcade game on the portal.', xp: 100 },
      'bounce-50': { title: 'Block Destroyer', desc: 'Score 50 points or more in a single session of Neon Bounce.', xp: 250 },
      'dodge-100': { title: 'Meteor Evader', desc: 'Score 100 points or more in Cosmic Dodger.', xp: 300 },
      'quest-level-5': { title: 'Memory Oracle', desc: 'Complete Stage 5 or higher in Grid Quest.', xp: 350 },
      'ai-chronicler': { title: 'AI Loreweaver', desc: 'Take 5 actions in the AI Chronicles: Infinite RPG.', xp: 400 }
    };

    const ach = achievementsMap[achId];
    if (!ach) return;

    const updatedAchievements = [...user.achievements, achId];
    const newXp = user.xp + ach.xp;
    // Simple level calculator (each 1000 XP level up)
    const newLevel = Math.floor(newXp / 1000) + 1;

    // Show achievement slide notification
    const alertId = `alert-${Date.now()}`;
    setNotifications(prev => [...prev, { id: alertId, title: ach.title, desc: ach.desc, xp: ach.xp }]);
    playVictoryChord();

    // Auto-dismiss alert
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== alertId));
    }, 5000);

    saveUser({
      ...user,
      xp: newXp,
      level: newLevel,
      achievements: updatedAchievements
    });
  };

  // Game over reporting
  const handleGameScoreSubmit = (score: number, gameId: string) => {
    if (!user) return;

    // 1. Calculate high score
    const currentHigh = user.highScores[gameId] || 0;
    const newHighScores = { ...user.highScores };
    if (score > currentHigh) {
      newHighScores[gameId] = score;
    }

    // 2. Add standard XP based on score (1 point score = 2 XP points)
    const earnedXp = Math.floor(score * 2);
    const newXp = user.xp + earnedXp;
    const newLevel = Math.floor(newXp / 1000) + 1;

    // 3. Track recently played
    const recent = [gameId, ...user.recentlyPlayed.filter(id => id !== gameId)].slice(0, 5);

    const updatedUser = {
      ...user,
      highScores: newHighScores,
      xp: newXp,
      level: newLevel,
      recentlyPlayed: recent
    };

    // Save
    setUser(updatedUser);
    localStorage.setItem('nexus_gamer', JSON.stringify(updatedUser));

    // 4. Check for milestones/achievements
    triggerUnlock('first-play');
    if (gameId === 'neon-bounce' && score >= 50) {
      triggerUnlock('bounce-50');
    }
    if (gameId === 'cosmic-dodger' && score >= 100) {
      triggerUnlock('dodge-100');
    }
    if (gameId === 'grid-quest' && score >= 200) {
      triggerUnlock('quest-level-5');
    }
  };

  // AI RPG action trigger checks
  const handleRpgActionCount = (actions: number) => {
    triggerUnlock('first-play');
    if (actions >= 5) {
      triggerUnlock('ai-chronicler');
    }
  };

  const handleToggleFavorite = (gameId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // prevent clicking gamecard play action
    if (!user) return;

    const isFav = user.favorites.includes(gameId);
    const updatedFavs = isFav 
      ? user.favorites.filter(id => id !== gameId)
      : [...user.favorites, gameId];

    saveUser({
      ...user,
      favorites: updatedFavs
    });
  };

  const handleLogin = (newUser: User) => {
    // Merge guest progress if they had any high scores/XP
    if (user && user.username === 'Guest Explorer') {
      newUser.xp = Math.max(newUser.xp, user.xp);
      newUser.level = Math.max(newUser.level, user.level);
      newUser.favorites = [...new Set([...newUser.favorites, ...user.favorites])];
      newUser.recentlyPlayed = [...new Set([...newUser.recentlyPlayed, ...user.recentlyPlayed])];
      newUser.achievements = [...new Set([...newUser.achievements, ...user.achievements])];
      newUser.highScores = { ...newUser.highScores, ...user.highScores };
    }
    saveUser(newUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('nexus_gamer');
    setUser(DEFAULT_GUEST);
    setActiveView('home');
  };

  const activeGame = GAMES.find(g => g.id === activeGameId);

  return (
    <div id="nexus-app-root" className="min-h-screen bg-[#050505] text-zinc-100 flex flex-col font-sans selection:bg-purple-600 selection:text-white">
      
      {/* Navbar header */}
      <Navbar 
        user={user} 
        onNavigate={(v) => { setActiveView(v); setActiveGameId(null); }} 
        activeView={activeView}
        onOpenLogin={() => setLoginModalOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main page content area */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Dynamic game play viewport modal */}
        {activeGameId && activeGame && (
          <div id="game-player-frame" className="space-y-6 animate-fadeIn">
            {/* Back to list banner */}
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <Gamepad2 className="h-5 w-5 text-purple-500" />
                <span className="font-sans font-bold text-lg text-white uppercase tracking-tight">Active Room: {activeGame.title}</span>
              </div>
              <button 
                onClick={() => setActiveGameId(null)}
                className="px-4 py-1.5 bg-[#09090b] border border-zinc-800 text-xs font-sans text-zinc-400 hover:text-white rounded-full transition-all cursor-pointer"
              >
                ← Exit Arcade Stage
              </button>
            </div>

            {/* Launch game controllers */}
            {activeGameId === 'neon-bounce' && (
              <NeonBounceGame 
                onGameOver={(score) => handleGameScoreSubmit(score, 'neon-bounce')} 
                highScore={user?.highScores['neon-bounce'] || 0}
              />
            )}
            {activeGameId === 'cosmic-dodger' && (
              <CosmicDodgerGame 
                onGameOver={(score) => handleGameScoreSubmit(score, 'cosmic-dodger')} 
                highScore={user?.highScores['cosmic-dodger'] || 0}
              />
            )}
            {activeGameId === 'grid-quest' && (
              <GridQuestGame 
                onGameOver={(score) => handleGameScoreSubmit(score, 'grid-quest')} 
                highScore={user?.highScores['grid-quest'] || 0}
              />
            )}
            {activeGameId === 'ai-rpg-adventure' && (
              <AiRpgGame 
                onTakeAction={handleRpgActionCount}
              />
            )}

            {/* Curated Game details */}
            <div className="max-w-xl mx-auto space-y-4 pt-4">
              <h3 className="font-sans font-black text-lg text-zinc-100 uppercase tracking-tight">Game Instructions</h3>
              <div className="p-4 bg-[#09090b]/50 border border-zinc-800 rounded-xl space-y-2">
                {activeGame.controls.map((ctrl, i) => (
                  <div key={i} className="text-xs font-mono text-zinc-300 flex gap-2">
                    <span className="text-purple-500 font-bold">▶</span>
                    <span>{ctrl}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Home Page View */}
        {!activeGameId && activeView === 'home' && (
          <div id="home-view" className="space-y-16 animate-fadeIn">
            {/* Spectacular Hero Banner */}
            <div className="relative text-center py-16 md:py-24 rounded-3xl bg-[#09090b] border border-purple-500/10 overflow-hidden px-4">
              {/* Radial gradient background lights */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-purple-600/15 blur-3xl pointer-events-none" />
              <div className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-blue-600/5 blur-3xl pointer-events-none" />

              <div className="max-w-3xl mx-auto space-y-6">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-600/10 border border-purple-500/30 text-purple-400 font-mono text-[10px] font-bold uppercase tracking-wider animate-pulse">
                  <Sparkles className="h-3.5 w-3.5" /> RETRO RECREATIONS & AI ADVENTURES
                </div>

                <h1 className="font-sans text-4xl sm:text-6xl font-black tracking-tight leading-tight uppercase bg-gradient-to-r from-zinc-100 via-purple-300 to-fuchsia-500 bg-clip-text text-transparent">
                  IMMEDIATE ONLINE<br />PLAYING ARCADE
                </h1>

                <p className="text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto leading-relaxed">
                  Welcome to Arcade Nexus. Embark on classic brick-breakers, dodge space hazards, train your cognitive patterns, or write custom dialogs in a text RPG driven live by Gemini AI. No installs. Zero load walls.
                </p>

                <div className="pt-4">
                  <button
                    onClick={() => setActiveView('catalog')}
                    className="group flex items-center gap-2 px-8 py-3 bg-purple-600 text-white rounded-xl font-sans font-black text-sm tracking-wider hover:bg-purple-500 shadow-[0_4px_25px_rgba(147,51,234,0.35)] transition-all cursor-pointer"
                  >
                    ENTER ARCADE CABINETS
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            </div>

            {/* Featured Playable Games Cabinet */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Gamepad2 className="h-5 w-5 text-purple-500" />
                  <h2 className="font-sans font-black text-xl text-white uppercase tracking-tight">FEATURED QUICK PLAY DECKS</h2>
                </div>
                <button 
                  onClick={() => setActiveView('catalog')}
                  className="text-xs font-mono text-purple-500 hover:text-purple-400 font-bold uppercase flex items-center gap-1 cursor-pointer"
                >
                  See All Cabinets <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Renders the top playable games */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {GAMES.slice(0, 4).map((game) => (
                  <div 
                    key={game.id}
                    onClick={() => setActiveGameId(game.id)}
                    className="group bg-[#09090b] border border-zinc-800 hover:border-purple-500 rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_4px_20px_rgba(147,51,234,0.1)] flex flex-col justify-between"
                  >
                    {/* Thumbnail */}
                    <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
                      <img 
                        src={game.thumbnail} 
                        alt={game.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-slate-950/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <Play className="h-8 w-8 text-purple-500 fill-purple-500" />
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-4 space-y-2 flex-grow flex flex-col justify-between">
                      <div className="space-y-1">
                        <span className="text-[9px] font-mono font-bold text-purple-400 uppercase tracking-wider bg-purple-600/10 px-2 py-0.5 rounded border border-purple-500/20 max-w-fit block">
                          {game.category}
                        </span>
                        <h3 className="font-sans font-bold text-sm text-zinc-100 group-hover:text-purple-400 transition-colors leading-tight pt-1">
                          {game.title}
                        </h3>
                        <p className="text-[11px] font-sans text-zinc-500 leading-normal line-clamp-2">
                          {game.description}
                        </p>
                      </div>

                      <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500 pt-2 border-t border-zinc-800">
                        <span>★ {game.rating.toFixed(1)}</span>
                        <span>{game.plays.toLocaleString()} plays</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bento features grid */}
            <div className="space-y-6">
              <h2 className="font-sans font-black text-xl text-white uppercase tracking-tight text-center md:text-left">
                SYSTEM FEATURES & CORE ARCHITECTURES
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* 1. Achievements */}
                <div className="p-6 bg-[#09090b]/50 border border-zinc-800 rounded-2xl space-y-3">
                  <div className="p-3 bg-purple-600/10 border border-purple-500/20 rounded-xl text-purple-400 max-w-fit">
                    <Trophy className="h-5 w-5" />
                  </div>
                  <h3 className="font-sans font-bold text-sm text-zinc-100">Durable Achievement Tracking</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Set high scores, unlock rare cosmetic badges, and gain level XP. Your credentials cache seamlessly directly in browser LocalStorage.
                  </p>
                </div>

                {/* 2. AI Companion */}
                <div className="p-6 bg-[#09090b]/50 border border-zinc-800 rounded-2xl space-y-3">
                  <div className="p-3 bg-purple-600/10 border border-purple-500/20 rounded-xl text-purple-400 max-w-fit">
                    <Bot className="h-5 w-5" />
                  </div>
                  <h3 className="font-sans font-bold text-sm text-zinc-100">Gemini AI Companionship</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Call our smart gaming guide sidebar. Ask for cheat codes, retro console history secrets, or customize game recommendation matching your exact mood.
                  </p>
                </div>

                {/* 3. Audio Synth */}
                <div className="p-6 bg-[#09090b]/50 border border-zinc-800 rounded-2xl space-y-3">
                  <div className="p-3 bg-purple-600/10 border border-purple-500/20 rounded-xl text-purple-400 max-w-fit">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <h3 className="font-sans font-bold text-sm text-zinc-100">Interactive Synthesizers</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">
                    Enjoy crisp spatial bleeps and bounce oscillations generated live using high-performance client Web Audio API oscillators.
                  </p>
                </div>

              </div>
            </div>

            {/* Latest Journal Post Preview */}
            <div className="bg-[#09090b] border border-zinc-800 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 justify-between shadow-lg">
              <div className="space-y-3 max-w-xl">
                <span className="text-[9px] font-mono text-purple-400 font-bold uppercase tracking-wider">LATEST JOURNAL INSIGHT</span>
                <h3 className="font-sans font-black text-lg text-zinc-100 uppercase">{BLOG_POSTS[0].title}</h3>
                <p className="text-xs text-zinc-500 leading-relaxed">{BLOG_POSTS[0].excerpt}</p>
                <div className="text-[10px] font-mono text-zinc-500">Read time: {BLOG_POSTS[0].readTime} • Published: {BLOG_POSTS[0].date}</div>
              </div>
              <button
                onClick={() => setActiveView('blog')}
                className="px-6 py-2.5 bg-[#050505] border border-zinc-800 hover:border-purple-500/30 text-purple-400 hover:text-purple-300 rounded-full text-xs font-sans font-bold flex items-center gap-1 shrink-0 cursor-pointer animate-fadeIn"
              >
                Launch Dev Journal <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* Catalog View */}
        {!activeGameId && activeView === 'catalog' && (
          <CatalogView 
            onPlayGame={(id) => setActiveGameId(id)} 
            favorites={user?.favorites || []}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {/* Dashboard View */}
        {!activeGameId && activeView === 'dashboard' && user && (
          <DashboardView 
            user={user} 
            onPlayGame={(id) => setActiveGameId(id)}
            favorites={user.favorites}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {/* Blog View */}
        {!activeGameId && activeView === 'blog' && (
          <BlogView />
        )}

        {/* FAQs View */}
        {!activeGameId && activeView === 'faq' && (
          <FaqView />
        )}

        {/* Contact form View */}
        {!activeGameId && activeView === 'contact' && (
          <ContactView />
        )}

        {/* Legal policy reader */}
        {!activeGameId && activeView === 'legal' && (
          <LegalView />
        )}

      </main>

      {/* Floating global AI companion chatbot */}
      <AiCompanion onPlayGame={(id) => { setActiveGameId(id); setActiveView('catalog'); }} />

      {/* Footer support navigation */}
      <Footer onNavigate={(v) => { setActiveView(v); setActiveGameId(null); }} />

      {/* Login profile modal overlay */}
      {loginModalOpen && (
        <LoginModal 
          onClose={() => setLoginModalOpen(false)} 
          onLogin={handleLogin}
        />
      )}

      {/* Sliding floating retro achievements notification banners */}
      <div id="achievement-notifiers-box" className="fixed bottom-6 left-6 z-50 space-y-2 pointer-events-none w-80 max-w-full">
        {notifications.map((notif) => (
          <div 
            key={notif.id}
            className="p-4 bg-[#09090b] border border-purple-500/30 rounded-xl shadow-2xl flex items-center gap-3 animate-slideIn select-none"
          >
            <div className="p-2 bg-gradient-to-br from-purple-500 to-fuchsia-600 rounded-lg text-white shadow-md animate-bounce shrink-0">
              <Award className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[9px] font-mono text-purple-400 font-black tracking-wider block uppercase">Achievement Unlocked!</span>
              <h4 className="font-sans font-bold text-xs text-white leading-tight">{notif.title}</h4>
              <p className="text-[10px] font-sans text-zinc-500 leading-normal mt-0.5">{notif.desc}</p>
              <span className="text-[10px] font-mono text-purple-400 font-bold block mt-1">+{notif.xp} XP AWARDED</span>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
