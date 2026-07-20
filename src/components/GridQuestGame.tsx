import { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Volume2, VolumeX, Brain, Sparkles, CheckCircle2 } from 'lucide-react';

interface GridQuestGameProps {
  onGameOver: (score: number, gameId: string) => void;
  highScore: number;
}

export default function GridQuestGame({ onGameOver, highScore }: GridQuestGameProps) {
  const [level, setLevel] = useState(1);
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<'idle' | 'showing' | 'player' | 'gameover' | 'victory'>('idle');
  const [activeCell, setActiveCell] = useState<number | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [strikes, setStrikes] = useState(3);

  const audioCtxRef = useRef<AudioContext | null>(null);

  const playBeep = (freq: number, duration: number, type: OscillatorType = 'sine') => {
    if (!soundEnabled) return;
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gainNode.gain.setValueAtTime(0.08, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn(e);
    }
  };

  // State refs to track sequence logic cleanly across timers
  const stateRef = useRef({
    sequence: [] as number[],
    playerIndex: 0,
    maxLevel: 8
  });

  const launchGame = () => {
    setScore(0);
    setLevel(1);
    setStrikes(3);
    setGameState('showing');
    generateSequence(1);
  };

  const generateSequence = (currLevel: number) => {
    const sequenceLength = currLevel + 2; // lvl 1: 3, lvl 2: 4, etc.
    const seq = [];
    for (let i = 0; i < sequenceLength; i++) {
      seq.push(Math.floor(Math.random() * 16)); // 16 cells in 4x4
    }
    stateRef.current.sequence = seq;
    stateRef.current.playerIndex = 0;
    setGameState('showing');
    setTimeout(() => {
      playSequence(seq);
    }, 600);
  };

  const playSequence = async (seq: number[]) => {
    for (let i = 0; i < seq.length; i++) {
      const cellIndex = seq[i];
      // Blink active cell
      setActiveCell(cellIndex);
      // Frequencies ranging dynamically across the grid (scale notes)
      const freq = 220 + (cellIndex * 25);
      playBeep(freq, 0.3, 'sine');
      await new Promise(resolve => setTimeout(resolve, 400));
      setActiveCell(null);
      await new Promise(resolve => setTimeout(resolve, 150));
    }
    setGameState('player');
  };

  const handleCellClick = (cellIndex: number) => {
    if (gameState !== 'player') return;

    const seq = stateRef.current.sequence;
    const pIdx = stateRef.current.playerIndex;

    setActiveCell(cellIndex);
    setTimeout(() => setActiveCell(null), 200);

    // Check hit
    if (cellIndex === seq[pIdx]) {
      // Correct node!
      const freq = 220 + (cellIndex * 25);
      playBeep(freq, 0.2, 'sine');
      
      const nextIdx = pIdx + 1;
      stateRef.current.playerIndex = nextIdx;

      // Completed full sequence successfully!
      if (nextIdx === seq.length) {
        setScore(prev => prev + (level * 50));
        
        if (level === stateRef.current.maxLevel) {
          // Completed all 8 levels! Victory
          setGameState('victory');
          playBeep(880, 0.5, 'sine');
          onGameOver(score + (level * 50) + 200, 'grid-quest');
        } else {
          // Advance to next level
          setLevel(prev => {
            const nextLvl = prev + 1;
            setTimeout(() => {
              generateSequence(nextLvl);
            }, 1000);
            return nextLvl;
          });
          playBeep(520, 0.3, 'triangle');
        }
      }
    } else {
      // Wrong node! Buzz error
      playBeep(120, 0.35, 'sawtooth');
      
      setStrikes(prev => {
        const nextStrikes = prev - 1;
        if (nextStrikes <= 0) {
          setGameState('gameover');
          onGameOver(score, 'grid-quest');
        } else {
          // Play sequence again so player gets another chance
          setGameState('showing');
          stateRef.current.playerIndex = 0;
          setTimeout(() => {
            playSequence(seq);
          }, 1000);
        }
        return nextStrikes;
      });
    }
  };

  return (
    <div id="grid-quest-stage" className="flex flex-col items-center p-4 bg-slate-900 border border-purple-500/10 rounded-2xl max-w-lg mx-auto shadow-2xl">
      
      {/* HUD Bar */}
      <div className="w-full flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
        <div className="flex gap-4">
          <div className="flex flex-col">
            <span className="text-[10px] font-mono text-slate-500">MIND SCORE</span>
            <span className="text-xl font-mono font-black text-purple-400">{score}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-mono text-slate-500">PEAK SHIELD</span>
            <span className="text-xl font-mono font-black text-slate-400">{highScore}</span>
          </div>
        </div>

        {/* Level Status & Strikes */}
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-mono text-slate-500">STAGE</span>
          <span className="text-lg font-mono font-black text-emerald-400">{level} / {stateRef.current.maxLevel}</span>
        </div>

        <div className="flex items-center gap-2">
          {/* Strikes */}
          <div className="flex gap-1">
            {[...Array(3)].map((_, i) => (
              <div 
                key={i} 
                className={`h-2.5 w-2.5 rounded-full ${
                  i < strikes ? 'bg-purple-500 shadow-[0_0_5px_rgba(168,85,247,0.8)]' : 'bg-slate-800'
                }`}
              />
            ))}
          </div>

          {/* Audio Toggle */}
          <button 
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer ml-1"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Grid Canvas Stage */}
      <div className="relative p-6 bg-slate-950 border-2 border-purple-500/20 rounded-xl w-full max-w-sm aspect-square flex flex-col justify-center items-center shadow-[0_0_20px_rgba(168,85,247,0.1)]">
        
        {/* The 4x4 Grid */}
        <div className="grid grid-cols-4 gap-3 w-full h-full max-w-[280px] max-h-[280px]">
          {[...Array(16)].map((_, idx) => {
            const isBlinking = activeCell === idx;
            return (
              <button
                key={idx}
                disabled={gameState !== 'player'}
                onClick={() => handleCellClick(idx)}
                className={`aspect-square rounded-lg border transition-all duration-150 cursor-pointer ${
                  isBlinking
                    ? 'bg-purple-400 border-purple-300 shadow-[0_0_15px_rgba(168,85,247,1)] scale-95'
                    : gameState === 'player'
                      ? 'bg-slate-900 border-slate-800 hover:border-purple-500/50 hover:bg-slate-850'
                      : 'bg-slate-950 border-slate-900'
                }`}
              />
            );
          })}
        </div>

        {/* Overlay Overrides */}
        {gameState !== 'showing' && gameState !== 'player' && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/85 backdrop-blur-sm p-6 text-center rounded-xl">
            {gameState === 'idle' && (
              <div className="space-y-4">
                <div className="p-3 bg-purple-500/10 rounded-full border border-purple-500/20 max-w-fit mx-auto animate-pulse">
                  <Brain className="h-8 w-8 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-lg font-sans font-black text-white uppercase tracking-wider">GRID QUEST PATTERN MEMORY</h3>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1">
                    Memorize the sequential light path flashed across the circuit grid, and duplicate it perfectly. Reach stage 5 to claim glory!
                  </p>
                </div>
                <button
                  onClick={launchGame}
                  className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-purple-500 to-indigo-500 text-white rounded-lg font-sans font-bold text-sm tracking-wider hover:brightness-110 shadow-lg"
                >
                  <Play className="h-4.5 w-4.5 fill-white" /> ENGAGE COGNITIVE LOGIC
                </button>
              </div>
            )}

            {gameState === 'gameover' && (
              <div className="space-y-4">
                <h3 className="text-2xl font-mono font-black text-rose-500 tracking-wider">SEQUENCE SYNCHRONIZATION OVERLOAD</h3>
                <div className="space-y-1">
                  <p className="text-xs text-slate-400">FINAL TACTICAL SCORE</p>
                  <p className="text-3xl font-mono font-black text-purple-400">{score}</p>
                </div>
                <button
                  onClick={launchGame}
                  className="flex items-center gap-2 px-5 py-2 bg-slate-900 border border-slate-800 hover:border-purple-500/30 text-white rounded-lg font-sans font-bold text-xs hover:bg-slate-850 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" /> RETRY CIRCUIT
                </button>
              </div>
            )}

            {gameState === 'victory' && (
              <div className="space-y-4">
                <div className="p-2 bg-emerald-500/10 rounded-full border border-emerald-500/20 max-w-fit mx-auto">
                  <CheckCircle2 className="h-8 w-8 text-emerald-400" />
                </div>
                <h3 className="text-2xl font-mono font-black text-emerald-400 tracking-wider">NEXUS SECURED!</h3>
                <p className="text-xs text-slate-400">All 8 security nodes memorized perfectly. You are a memory master.</p>
                <div className="space-y-1">
                  <p className="text-xs text-slate-400">TOTAL SCORE WITH VICTORY BONUS</p>
                  <p className="text-3xl font-mono font-black text-emerald-300">{score + 200}</p>
                </div>
                <button
                  onClick={launchGame}
                  className="flex items-center gap-2 px-5 py-2 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 rounded-lg font-sans font-bold text-xs hover:bg-emerald-500/30 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" /> PLAY AGAIN
                </button>
              </div>
            )}
          </div>
        )}

        {/* Action instruction text */}
        {gameState === 'showing' && (
          <div className="absolute top-3 px-3 py-1 bg-purple-500/10 border border-purple-500/20 rounded-full text-[10px] font-mono text-purple-300 animate-pulse">
            👀 MEMORIZE SEQUENCE...
          </div>
        )}
        {gameState === 'player' && (
          <div className="absolute top-3 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-[10px] font-mono text-emerald-300 animate-pulse">
            ⚡ YOUR TURN: REPEAT PATTERN
          </div>
        )}
      </div>

      <div className="w-full flex justify-between items-center text-[10px] font-mono text-slate-500 pt-3 mt-3 border-t border-slate-800">
        <span>🤖 Ascending tone pitches correspond to matrix cell index</span>
      </div>
    </div>
  );
}
