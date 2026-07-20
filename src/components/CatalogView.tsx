import React, { useState, useMemo } from 'react';
import { Search, Compass, Flame, Brain, Gamepad2, Award } from 'lucide-react';
import { Game } from '../types';
import { GAMES } from '../data';
import GameCard from './GameCard';

interface CatalogViewProps {
  onPlayGame: (gameId: string) => void;
  favorites: string[];
  onToggleFavorite: (gameId: string, e: React.MouseEvent) => void;
}

export default function CatalogView({ onPlayGame, favorites, onToggleFavorite }: CatalogViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'All Games', icon: Compass },
    { id: 'arcade', label: 'Classic Arcade', icon: Gamepad2 },
    { id: 'action', label: 'Action Ref', icon: Flame },
    { id: 'puzzle', label: 'Logic Mind', icon: Brain },
    { id: 'ai-adventure', label: 'AI Quest', icon: Award }
  ];

  // Memoized search and category filtering
  const filteredGames = useMemo(() => {
    return GAMES.filter((game) => {
      const matchesSearch = 
        game.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        game.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        game.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesCategory = selectedCategory === 'all' || game.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [searchQuery, selectedCategory]);

  // Aggregate stats across our catalog
  const totalCatalogPlays = useMemo(() => {
    return GAMES.reduce((sum, g) => sum + g.plays, 0);
  }, []);

  return (
    <div id="catalog-view-root" className="space-y-8 animate-fadeIn">
      {/* Visual Banner */}
      <div className="relative rounded-2xl bg-[#09090b] border border-zinc-800 overflow-hidden p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Ambient neon radial */}
        <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-purple-600/5 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-12 -right-12 w-48 h-48 rounded-full bg-blue-600/5 blur-3xl pointer-events-none" />

        <div className="space-y-2 text-center md:text-left max-w-lg">
          <h2 className="font-sans text-3xl font-black text-white tracking-tight uppercase leading-tight">
            NEXUS INSTANT-PLAY FREE DECK
          </h2>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Jump immediately into our premium, client-side, zero-install arcade catalog! Unlock achievements, and explore text RPGs powered by server-side Gemini AI.
          </p>
        </div>

        {/* Catalog stats */}
        <div className="grid grid-cols-2 gap-4 text-center border-l-0 md:border-l border-zinc-800 pl-0 md:pl-8">
          <div className="space-y-0.5">
            <span className="text-[10px] font-mono text-zinc-500 uppercase">Total Plays</span>
            <p className="text-xl font-mono font-black text-purple-400">{totalCatalogPlays.toLocaleString()}</p>
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] font-mono text-zinc-500 uppercase">Avg Rating</span>
            <p className="text-xl font-mono font-black text-amber-400">★ 4.65</p>
          </div>
        </div>
      </div>

      {/* Categories & Search controls bar */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Tabs selector */}
        <div className="flex flex-wrap gap-1.5 w-full md:w-auto">
          {categories.map((cat) => {
            const CatIcon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg font-sans font-medium text-xs transition-all cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-zinc-900 text-white border border-zinc-800'
                    : 'bg-[#09090b] border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white'
                }`}
              >
                <CatIcon className="h-3.5 w-3.5" />
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search game titles or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-950 border border-zinc-800 focus:border-purple-500/50 rounded-full pl-10 pr-4 py-2 text-xs text-white focus:outline-none"
          />
        </div>

      </div>

      {/* Grid List */}
      {filteredGames.length === 0 ? (
        <div className="text-center p-12 bg-[#09090b]/50 rounded-xl border border-zinc-800 border-dashed">
          <p className="text-sm text-zinc-500 font-mono">⚡ No match records found in the Nexus database.</p>
          <button 
            onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }} 
            className="mt-3 px-4 py-2 bg-zinc-900 border border-zinc-800 text-xs font-sans text-zinc-300 rounded-full hover:text-white transition-colors cursor-pointer"
          >
            Purge Search Filter
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGames.map((game) => (
            <GameCard
              key={game.id}
              game={game}
              onPlay={onPlayGame}
              isFavorite={favorites.includes(game.id)}
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
