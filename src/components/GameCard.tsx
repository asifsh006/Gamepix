import React from 'react';
import { Star, Play, Flame, Brain, Gamepad2, Award } from 'lucide-react';
import { Game } from '../types';

interface GameCardProps {
  key?: string;
  game: Game;
  onPlay: (gameId: string) => void;
  isFavorite: boolean;
  onToggleFavorite: (gameId: string, e: React.MouseEvent) => void;
}

export default function GameCard({ game, onPlay, isFavorite, onToggleFavorite }: GameCardProps) {
  // Select icons based on category
  const renderCategoryIcon = () => {
    switch (game.category) {
      case 'arcade': return <Gamepad2 className="h-3 w-3 text-purple-400" />;
      case 'puzzle': return <Brain className="h-3 w-3 text-purple-400" />;
      case 'action': return <Flame className="h-3 w-3 text-fuchsia-400" />;
      case 'ai-adventure': return <Award className="h-3 w-3 text-fuchsia-400" />;
      default: return <Gamepad2 className="h-3 w-3 text-zinc-500" />;
    }
  };

  // Select border glow based on category
  const getGlowStyle = () => {
    switch (game.category) {
      case 'arcade': return 'group-hover:border-purple-500/50 group-hover:shadow-[0_0_15px_rgba(147,51,234,0.15)]';
      case 'puzzle': return 'group-hover:border-purple-500/50 group-hover:shadow-[0_0_15px_rgba(168,85,247,0.15)]';
      case 'action': return 'group-hover:border-fuchsia-500/50 group-hover:shadow-[0_0_15px_rgba(217,70,239,0.15)]';
      case 'ai-adventure': return 'group-hover:border-fuchsia-500/50 group-hover:shadow-[0_0_15px_rgba(217,70,239,0.15)]';
      default: return 'group-hover:border-zinc-700';
    }
  };

  const getTagStyle = (cat: string) => {
    switch (cat) {
      case 'arcade': return 'bg-purple-500/10 text-purple-300 border-purple-500/20';
      case 'puzzle': return 'bg-purple-500/10 text-purple-300 border-purple-500/20';
      case 'action': return 'bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-500/20';
      case 'ai-adventure': return 'bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-500/20';
      default: return 'bg-zinc-850 text-zinc-300 border-zinc-800';
    }
  };

  return (
    <div 
      id={`game-card-${game.id}`}
      onClick={() => onPlay(game.id)}
      className={`group relative flex flex-col bg-[#09090b] border border-zinc-800 rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:-translate-y-1 ${getGlowStyle()}`}
    >
      {/* Thumbnail and Play Overlay */}
      <div className="relative aspect-video w-full overflow-hidden bg-zinc-950">
        <img 
          src={game.thumbnail} 
          alt={game.title} 
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
        
        {/* Play Icon Overlay */}
        <div className="absolute inset-0 bg-zinc-950/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300">
          <div className="p-3 bg-purple-600 text-white rounded-full scale-75 group-hover:scale-100 transition-all duration-300 shadow-[0_0_15px_rgba(147,51,234,0.6)]">
            <Play className="h-6 w-6 fill-white text-white" />
          </div>
        </div>

        {/* Favorite Heart Button */}
        <button
          onClick={(e) => onToggleFavorite(game.id, e)}
          className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-zinc-950/70 border border-zinc-800 backdrop-blur-sm text-zinc-400 hover:text-rose-500 hover:border-rose-500/50 transition-all cursor-pointer"
          title={isFavorite ? "Remove from Favorites" : "Add to Favorites"}
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 24 24" 
            fill={isFavorite ? "currentColor" : "none"} 
            stroke="currentColor" 
            strokeWidth="2" 
            className={`h-4 w-4 ${isFavorite ? "text-rose-500 fill-rose-500" : ""}`}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
          </svg>
        </button>

        {/* Plays Badge */}
        <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-zinc-950/60 border border-zinc-800/40 rounded backdrop-blur-sm text-[10px] font-mono text-zinc-400">
          {game.plays.toLocaleString()} plays
        </div>
      </div>

      {/* Info Body */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-1">
          {/* Category & Rating Row */}
          <div className="flex items-center justify-between">
            <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded border text-[10px] font-mono font-bold uppercase tracking-wider ${getTagStyle(game.category)}`}>
              {renderCategoryIcon()}
              {game.category}
            </div>
            
            <div className="flex items-center gap-1 text-xs font-mono text-amber-400">
              <Star className="h-3.5 w-3.5 fill-amber-400" />
              {game.rating.toFixed(1)}
            </div>
          </div>

          <h3 className="font-sans font-bold text-base text-zinc-100 group-hover:text-purple-400 transition-colors pt-1 leading-tight line-clamp-1">
            {game.title}
          </h3>
          
          <p className="text-xs font-sans text-zinc-400 leading-relaxed line-clamp-2 pt-0.5">
            {game.description}
          </p>
        </div>

        {/* Tags footer */}
        <div className="flex flex-wrap gap-1 pt-1">
          {game.tags.slice(0, 3).map((tag) => (
            <span 
              key={tag}
              className="px-1.5 py-0.5 bg-zinc-950 border border-zinc-800/50 rounded text-[9px] font-mono text-zinc-500"
            >
              #{tag}
            </span>
          ))}
          {!game.playable && (
            <span className="ml-auto px-1.5 py-0.5 bg-zinc-950 text-zinc-600 rounded text-[9px] font-mono border border-zinc-800">
              Offline
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
