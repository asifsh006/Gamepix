import React from 'react';
import { Award, Star, History, Trophy, ShieldAlert, Cpu, Sparkles, Play, Zap, HelpCircle } from 'lucide-react';
import { User, Achievement } from '../types';
import { ACHIEVEMENTS, GAMES } from '../data';

interface DashboardViewProps {
  user: User;
  onPlayGame: (gameId: string) => void;
  favorites: string[];
  onToggleFavorite: (gameId: string, e: React.MouseEvent) => void;
}

export default function DashboardView({ user, onPlayGame, favorites, onToggleFavorite }: DashboardViewProps) {
  // Map favorite IDs to actual game objects
  const favoriteGames = GAMES.filter(g => user.favorites.includes(g.id));
  const recentGames = GAMES.filter(g => user.recentlyPlayed.includes(g.id));

  // Calculates level bounds
  const nextLevelXp = user.level * 1000;
  const currentLevelProgress = user.xp % 1000;
  const progressPercent = Math.min(100, Math.floor((currentLevelProgress / 1000) * 100));

  const totalAchievementsUnlocked = user.achievements.length;

  const renderAchievementIcon = (iconName: string) => {
    switch (iconName) {
      case 'Play': return <Play className="h-5 w-5" />;
      case 'Trophy': return <Trophy className="h-5 w-5" />;
      case 'Zap': return <Zap className="h-5 w-5" />;
      case 'Cpu': return <Cpu className="h-5 w-5" />;
      case 'Sparkles': return <Sparkles className="h-5 w-5" />;
      default: return <Award className="h-5 w-5" />;
    }
  };

  return (
    <div id="dashboard-view-root" className="space-y-8 animate-fadeIn font-sans text-xs">
      
      {/* 1. Profile Status Overview Card */}
      <div className="relative rounded-2xl bg-[#09090b] border border-zinc-800 p-6 md:p-8 flex flex-col md:flex-row items-center gap-6 shadow-xl">
        <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-purple-600/5 blur-3xl pointer-events-none" />

        {/* Large Avatar */}
        <div className="relative">
          <img 
            src={user.avatar} 
            alt={user.username} 
            className="h-20 w-20 rounded-full border-2 border-purple-500 object-cover shadow-[0_0_15px_rgba(147,51,234,0.3)]"
            referrerPolicy="no-referrer"
          />
          <div className="absolute -bottom-1.5 -right-1.5 bg-amber-500 border border-zinc-950 rounded-full h-7 w-7 flex items-center justify-center font-mono font-bold text-slate-950 text-xs shadow-md">
            {user.level}
          </div>
        </div>

        {/* Player Name and XP */}
        <div className="flex-1 space-y-3 text-center md:text-left w-full">
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight">{user.username}</h2>
            <p className="text-zinc-500">{user.email}</p>
          </div>

          <div className="space-y-1 max-w-md mx-auto md:mx-0">
            <div className="flex justify-between text-[10px] font-mono text-zinc-400">
              <span>LEVEL {user.level} REPUTATION PROGRESS</span>
              <span>{user.xp} XP total • {1000 - currentLevelProgress} XP to Lvl {user.level + 1}</span>
            </div>
            <div className="w-full h-3 bg-zinc-950 border border-zinc-850 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-purple-600 via-fuchsia-500 to-pink-500 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        {/* Player Quick Stats */}
        <div className="grid grid-cols-3 gap-6 text-center border-t md:border-t-0 md:border-l border-zinc-800 pt-6 md:pt-0 pl-0 md:pl-8 w-full md:w-auto">
          <div className="space-y-1">
            <Trophy className="h-5 w-5 text-amber-400 mx-auto" />
            <span className="text-[9px] font-mono text-zinc-500 block uppercase">Achievements</span>
            <p className="text-lg font-mono font-black text-white">{totalAchievementsUnlocked} / {ACHIEVEMENTS.length}</p>
          </div>
          <div className="space-y-1">
            <Star className="h-5 w-5 text-rose-400 mx-auto" />
            <span className="text-[9px] font-mono text-zinc-500 block uppercase">Favorites</span>
            <p className="text-lg font-mono font-black text-white">{user.favorites.length}</p>
          </div>
          <div className="space-y-1">
            <History className="h-5 w-5 text-purple-400 mx-auto" />
            <span className="text-[9px] font-mono text-zinc-500 block uppercase">Unlocked Badges</span>
            <p className="text-lg font-mono font-black text-white">{totalAchievementsUnlocked}</p>
          </div>
        </div>
      </div>

      {/* Grid containing Favorites & Achievement logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left column: Achievements (takes 2 cols on wide screen) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-purple-400" />
            <h3 className="font-sans font-black text-lg text-white uppercase tracking-tight">ARCADE ACHIEVEMENT BADGES</h3>
          </div>

          <div className="space-y-3">
            {ACHIEVEMENTS.map((ach) => {
              const isUnlocked = user.achievements.includes(ach.id);
              return (
                <div 
                  key={ach.id}
                  className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                    isUnlocked 
                      ? 'bg-[#09090b] border-purple-500/20 shadow-[0_2px_10px_rgba(147,51,234,0.05)]' 
                      : 'bg-[#09090b]/40 border-zinc-900 opacity-60'
                  }`}
                >
                  {/* Badge Icon */}
                  <div className={`p-3 rounded-xl border shrink-0 ${
                    isUnlocked 
                      ? `bg-gradient-to-br ${ach.badgeColor} border-transparent text-slate-950 shadow-md` 
                      : 'bg-zinc-900 border-zinc-800 text-zinc-600'
                  }`}>
                    {renderAchievementIcon(ach.icon)}
                  </div>

                  {/* Desc */}
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className={`font-sans font-bold text-sm ${isUnlocked ? 'text-zinc-100' : 'text-zinc-500'}`}>
                        {ach.title}
                      </h4>
                      {isUnlocked && (
                        <span className="text-[9px] font-mono px-1.5 py-0.5 bg-purple-600/10 rounded border border-purple-500/20 text-purple-400 font-bold uppercase tracking-wider">
                          UNLOCKED
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-sans text-zinc-500 leading-normal">
                      {ach.description}
                    </p>
                  </div>

                  {/* XP Value */}
                  <div className="text-right shrink-0">
                    <span className={`font-mono text-sm font-black ${isUnlocked ? 'text-purple-400' : 'text-zinc-700'}`}>
                      +{ach.xp} XP
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right column: Favorites & High scores list */}
        <div className="space-y-6">
          {/* Favorites list */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-rose-400" />
              <h3 className="font-sans font-black text-lg text-white uppercase tracking-tight">FAVORITED CLICKS</h3>
            </div>

            {favoriteGames.length === 0 ? (
              <div className="p-6 bg-[#09090b]/50 border border-zinc-800 rounded-xl text-center text-zinc-500 font-sans">
                No favorited games yet. Click the heart icons on any game card to add it here!
              </div>
            ) : (
              <div className="space-y-2">
                {favoriteGames.map((game) => (
                  <div 
                    key={game.id}
                    onClick={() => onPlayGame(game.id)}
                    className="flex items-center gap-3 p-2 bg-[#09090b] border border-zinc-800 hover:border-purple-500/30 rounded-lg cursor-pointer transition-all group"
                  >
                    <img 
                      src={game.thumbnail} 
                      alt={game.title} 
                      className="h-10 w-16 object-cover rounded border border-zinc-800"
                      referrerPolicy="no-referrer"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-sans font-bold text-xs text-zinc-300 group-hover:text-purple-400 truncate">{game.title}</h4>
                      <p className="text-[10px] font-mono text-zinc-500 uppercase">{game.category}</p>
                    </div>
                    <span className="text-xs text-amber-400 font-mono flex items-center gap-0.5">★ {game.rating.toFixed(1)}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* High Scores summary */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-500" />
              <h3 className="font-sans font-black text-lg text-white uppercase tracking-tight">HIGH SCORE RECORDINGS</h3>
            </div>

            {Object.keys(user.highScores).length === 0 ? (
              <div className="p-6 bg-[#09090b]/50 border border-zinc-800 rounded-xl text-center text-zinc-500 font-sans">
                No high scores logged yet. Fire up Neon Bounce or Cosmic Dodger to set some scores!
              </div>
            ) : (
              <div className="p-4 bg-[#09090b] border border-zinc-800 rounded-xl space-y-3">
                {Object.entries(user.highScores).map(([gameId, score]) => {
                  const game = GAMES.find(g => g.id === gameId);
                  return (
                    <div key={gameId} className="flex justify-between items-center text-xs font-mono pb-2 border-b border-zinc-800/50 last:border-0 last:pb-0">
                      <span className="text-zinc-400 font-sans font-semibold">{game?.title || gameId}</span>
                      <span className="text-purple-400 font-bold">{score} pts</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
