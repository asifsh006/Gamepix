import { useState, useRef, useEffect } from 'react';
import { Sparkles, Shield, User, Zap, Star, ShieldAlert, Coins, Footprints, RotateCcw, Plus, Trash2, ChevronRight } from 'lucide-react';
import { RpgGameState } from '../types';

interface AiRpgGameProps {
  onTakeAction: (actionCount: number) => void;
}

const HEROES = [
  { id: 'Warrior', name: 'Valorous Knight', icon: Shield, desc: 'Heavy armor, wields a physical broadsword. High survivability, relies on brute physical prowess.', items: ['Broadsword', 'Iron Shield', 'Health Potion'] },
  { id: 'Mage', name: 'Arcane Wizard', icon: Zap, desc: 'Wields magic spellbooks, manipulates elements. High intellect, vulnerable in close combat.', items: ['Spellbook of Embers', 'Mana Staff', 'Elixir of Life'] },
  { id: 'Rogue', name: 'Shadow Assassin', icon: Star, desc: 'Stealth-expert, wields venomous daggers. Excels in traps, sneaking, and precision strikes.', items: ['Dual Poison Daggers', 'Smoke Bomb', 'Lockpicks'] },
  { id: 'Hacker', name: 'Netrunner Cyber', icon: User, desc: 'Cyber-hacker, manipulates spatial digital matrices. Overrides mechanical gates and robot units.', items: ['Neural Hack-Deck', 'Monowire', 'Stim-Pack'] }
];

export default function AiRpgGame({ onTakeAction }: AiRpgGameProps) {
  const [selectedHero, setSelectedHero] = useState<string | null>(null);
  const [gameState, setGameState] = useState<RpgGameState | null>(null);
  const [loading, setLoading] = useState(false);
  const [customAction, setCustomAction] = useState('');
  const [logs, setLogs] = useState<{ action: string; story: string }[]>([]);
  const [actionCount, setActionCount] = useState(0);

  const scrollRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom of conversation
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, loading]);

  const selectHero = async (heroId: string) => {
    setSelectedHero(heroId);
    setLoading(true);
    setLogs([]);
    setActionCount(0);

    try {
      const response = await fetch('/api/gemini/generate-rpg', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ characterType: heroId })
      });

      if (!response.ok) throw new Error('Failed to bootstrap RPG.');
      const data: RpgGameState = await response.json();
      setGameState(data);
      setLogs([{ action: 'Embarks on adventure', story: data.story }]);
    } catch (e) {
      console.error(e);
      // Fallback
      setGameState({
        story: "👾 Gemini server is offline. Run in local simulation mode. You step foot into the caves of shadows...",
        choices: ["Explore deeper", "Search backpack", "Flee"],
        hp: 100,
        xp: 0,
        gold: 15,
        inventory: ['Ancient Blade', 'Elixir'],
        location: 'Shadow Caves',
        status: 'playing'
      });
    } finally {
      setLoading(false);
    }
  };

  const chooseOption = async (optionText: string) => {
    if (loading || !gameState) return;
    setLoading(true);

    const prevLogs = [...logs];
    const newCount = actionCount + 1;
    setActionCount(newCount);
    onTakeAction(newCount); // notify parent for achievement calculations

    try {
      const response = await fetch('/api/gemini/generate-rpg', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: optionText,
          state: gameState,
          characterType: selectedHero
        })
      });

      if (!response.ok) throw new Error('Action execution failed.');
      const data: RpgGameState = await response.json();
      setGameState(data);
      setLogs([...prevLogs, { action: optionText, story: data.story }]);
      setCustomAction('');
    } catch (e) {
      console.error(e);
      // Mock progression if fail
      const nextHp = Math.max(0, gameState.hp - 10);
      const nextState: RpgGameState = {
        ...gameState,
        story: `You bravely try to "${optionText}". In the process, you run into some cave rubble (-10 HP) but find minor items (+10 Gold).`,
        choices: ["Move forward carefully", "Drink potion to recover", "Rest on a boulder"],
        hp: nextHp,
        gold: gameState.gold + 10,
        xp: gameState.xp + 15,
        status: nextHp <= 0 ? 'gameover' : 'playing'
      };
      setGameState(nextState);
      setLogs([...prevLogs, { action: optionText, story: nextState.story }]);
    } finally {
      setLoading(false);
    }
  };

  const handleRestart = () => {
    setSelectedHero(null);
    setGameState(null);
    setLogs([]);
  };

  return (
    <div id="ai-rpg-stage" className="w-full max-w-4xl mx-auto bg-slate-900 border border-fuchsia-500/10 rounded-2xl overflow-hidden shadow-2xl min-h-[500px] flex flex-col md:flex-row">
      
      {/* 1. Hero Class Selector Screen */}
      {!selectedHero && (
        <div className="w-full p-8 flex flex-col items-center justify-center space-y-6">
          <div className="text-center space-y-2 max-w-lg">
            <div className="p-3 bg-fuchsia-500/10 border border-fuchsia-500/20 rounded-full max-w-fit mx-auto animate-pulse">
              <Sparkles className="h-8 w-8 text-fuchsia-400" />
            </div>
            <h2 className="font-sans text-3xl font-black text-white tracking-tight uppercase">CHRONICLES: INFINITE RPG</h2>
            <p className="text-sm text-slate-400">
              An endless interactive text RPG powered live by Gemini AI! Choose your hero class, explore procedurally generated scenarios, collect rare items, and type custom actions!
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-3xl">
            {HEROES.map((hero) => {
              const HeroIcon = hero.icon;
              return (
                <button
                  key={hero.id}
                  onClick={() => selectHero(hero.id)}
                  className="p-5 rounded-xl border border-slate-800 bg-slate-950/40 hover:border-fuchsia-500/50 hover:bg-slate-950 transition-all flex flex-col items-center text-center space-y-3 cursor-pointer group"
                >
                  <div className="p-3 rounded-lg bg-fuchsia-500/10 border border-fuchsia-500/20 group-hover:bg-fuchsia-500/20 transition-all">
                    <HeroIcon className="h-6 w-6 text-fuchsia-400" />
                  </div>
                  <div>
                    <h4 className="font-sans font-bold text-base text-slate-200 group-hover:text-fuchsia-300 transition-colors">{hero.name}</h4>
                    <p className="text-[11px] text-slate-500 leading-normal mt-1">{hero.desc}</p>
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 pt-2 border-t border-slate-900 w-full">
                    Items: {hero.items.slice(0, 2).join(', ')}...
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Active Game Screen */}
      {selectedHero && gameState && (
        <>
          {/* Side Panel: Hero Stats & Inventory */}
          <div className="w-full md:w-1/3 bg-slate-950 border-r border-slate-800/80 p-5 space-y-6 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Profile card */}
              <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
                <div className="p-2.5 rounded-xl bg-fuchsia-500/10 border border-fuchsia-500/20">
                  <User className="h-5 w-5 text-fuchsia-400" />
                </div>
                <div>
                  <h4 className="font-sans font-bold text-sm text-slate-200">{selectedHero} Legend</h4>
                  <span className="text-[10px] font-mono text-fuchsia-400">Level {Math.floor(gameState.xp / 100) + 1} Explorer</span>
                </div>
              </div>

              {/* Stats */}
              <div className="space-y-3">
                {/* HP */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono text-slate-400">
                    <span>VITALITY (HP)</span>
                    <span className={gameState.hp < 30 ? 'text-rose-400 font-bold' : 'text-emerald-400'}>{gameState.hp}/100</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-900 border border-slate-800 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-300 ${
                        gameState.hp < 30 ? 'bg-rose-500 animate-pulse' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${gameState.hp}%` }}
                    />
                  </div>
                </div>

                {/* XP */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[11px] font-mono text-slate-400">
                    <span>EXPERIENCE (XP)</span>
                    <span className="text-cyan-400">{gameState.xp}</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-900 border border-slate-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-cyan-500 rounded-full transition-all duration-300"
                      style={{ width: `${gameState.xp % 100}%` }}
                    />
                  </div>
                </div>

                {/* Gold */}
                <div className="flex items-center justify-between p-2 bg-slate-900/50 border border-slate-800 rounded-lg">
                  <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                    <Coins className="h-3.5 w-3.5 text-amber-500" /> PURSE GOLD
                  </span>
                  <span className="text-sm font-mono font-bold text-amber-400">{gameState.gold}g</span>
                </div>

                {/* Location */}
                <div className="flex items-center justify-between p-2 bg-slate-900/50 border border-slate-800 rounded-lg">
                  <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                    <Footprints className="h-3.5 w-3.5 text-fuchsia-400" /> REGION
                  </span>
                  <span className="text-xs font-sans font-semibold text-slate-300 max-w-[120px] truncate">{gameState.location}</span>
                </div>
              </div>

              {/* Inventory */}
              <div className="space-y-2">
                <h5 className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-500">Backpack Contents</h5>
                <div className="flex flex-wrap gap-1.5 max-h-[140px] overflow-y-auto">
                  {gameState.inventory.length === 0 ? (
                    <span className="text-[10px] font-mono text-slate-600">Backpack is empty...</span>
                  ) : (
                    gameState.inventory.map((item, i) => (
                      <span 
                        key={i}
                        className="px-2 py-1 bg-slate-900 border border-slate-800 text-[10px] font-sans text-slate-300 rounded"
                      >
                        🎒 {item}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={handleRestart}
              className="w-full py-2 bg-slate-900 border border-slate-850 hover:bg-slate-800 rounded-lg text-xs font-sans font-medium text-slate-400 hover:text-white transition-all cursor-pointer flex justify-center items-center gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Flee & Reset Character
            </button>
          </div>

          {/* Chat/Story Terminal */}
          <div className="flex-1 p-5 flex flex-col justify-between h-[500px]">
            {/* Scrollable Story Logs */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto space-y-4 pr-1 pb-4 border-b border-slate-800/60 scroll-smooth"
            >
              {logs.map((log, i) => (
                <div key={i} className="space-y-2">
                  {i > 0 && (
                    <div className="flex items-center gap-2 text-[10px] font-mono text-slate-600 border-l-2 border-slate-800 pl-2">
                      <span>Action taken:</span>
                      <span className="text-fuchsia-400 font-semibold">{log.action}</span>
                    </div>
                  )}
                  <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800/50 leading-relaxed font-sans text-xs text-slate-300 whitespace-pre-wrap">
                    {/* Visual Bold formatting inside RPG dialog */}
                    {log.story.split('**').map((part, index) => 
                      index % 2 === 1 ? <strong key={index} className="text-fuchsia-300 font-bold">{part}</strong> : part
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 p-4 bg-slate-950/20 border border-slate-900 rounded-xl w-fit font-mono text-[10px] text-fuchsia-400">
                  <div className="w-1.5 h-1.5 bg-fuchsia-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  <div className="w-1.5 h-1.5 bg-fuchsia-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                  <div className="w-1.5 h-1.5 bg-fuchsia-500 rounded-full animate-bounce"></div>
                  <span>Gemini GM compiling results...</span>
                </div>
              )}
            </div>

            {/* Input Controls Panel */}
            <div className="pt-4 space-y-3">
              {/* Choices Buttons */}
              {gameState.status === 'playing' ? (
                <div className="space-y-1.5">
                  <p className="text-[10px] font-mono text-slate-500">Formulate Next Step:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {gameState.choices.map((choice, i) => (
                      <button
                        key={i}
                        disabled={loading}
                        onClick={() => chooseOption(choice)}
                        className="p-2.5 text-left bg-slate-950 border border-slate-800 hover:border-fuchsia-500/30 text-xs font-sans text-slate-300 hover:text-white rounded-lg transition-all cursor-pointer hover:bg-slate-900 leading-snug flex items-center justify-between"
                      >
                        <span>{choice}</span>
                        <ChevronRight className="h-3.5 w-3.5 text-slate-600 shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-slate-950 text-center space-y-3 border border-slate-800">
                  <h4 className={`text-lg font-mono font-black ${gameState.status === 'gameover' ? 'text-rose-500' : 'text-emerald-400'}`}>
                    {gameState.status === 'gameover' ? '☠️ YOUR HERO HAS FALLEN' : '🏆 MAGNIFICENT VICTORY'}
                  </h4>
                  <button
                    onClick={handleRestart}
                    className="px-5 py-2 bg-fuchsia-500 text-slate-950 rounded-lg text-xs font-sans font-bold shadow-lg shadow-fuchsia-950/30 cursor-pointer"
                  >
                    Start New Chronicles Quest
                  </button>
                </div>
              )}

              {/* Custom typed action */}
              {gameState.status === 'playing' && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    disabled={loading}
                    placeholder="Or type anything you wish to try... (e.g. 'I check the lock for traps')"
                    value={customAction}
                    onChange={(e) => setCustomAction(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && chooseOption(customAction)}
                    className="flex-1 bg-slate-950 border border-slate-850 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-fuchsia-500/50"
                  />
                  <button
                    disabled={loading || !customAction.trim()}
                    onClick={() => chooseOption(customAction)}
                    className="px-4 py-2 bg-gradient-to-r from-fuchsia-500 to-indigo-500 text-white rounded-lg font-sans font-bold text-xs hover:brightness-110 cursor-pointer shadow-md shadow-fuchsia-950/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 shrink-0"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-white" /> SUBMIT
                  </button>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
