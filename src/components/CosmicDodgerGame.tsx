import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Volume2, VolumeX, Flame, Zap } from 'lucide-react';

interface CosmicDodgerGameProps {
  onGameOver: (score: number, gameId: string) => void;
  highScore: number;
}

export default function CosmicDodgerGame({ onGameOver, highScore }: CosmicDodgerGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [fuel, setFuel] = useState(100);
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameover'>('idle');
  const [soundEnabled, setSoundEnabled] = useState(true);

  const audioCtxRef = useRef<AudioContext | null>(null);

  // Audio synthesizer helper
  const playSynth = (freqStart: number, freqEnd: number, duration: number, wave: OscillatorType = 'sine') => {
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
      const gain = ctx.createGain();

      osc.type = wave;
      osc.frequency.setValueAtTime(freqStart, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freqEnd, ctx.currentTime + duration);

      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn(e);
    }
  };

  // State refs to bypass React state bottlenecks inside 60FPS canvas loop
  const varsRef = useRef({
    playerX: 195,
    playerWidth: 30,
    playerHeight: 30,
    stars: [] as { x: number; y: number; speed: number; size: number }[],
    asteroids: [] as { x: number; y: number; size: number; speed: number; angle: number; rotation: number }[],
    plasmas: [] as { x: number; y: number; size: number; speed: number }[],
    maxAsteroids: 5,
    asteroidSpawnTimer: 0,
    plasmaSpawnTimer: 0,
    fuelPct: 100,
    keys: { left: false, right: false },
    gameTimer: 0,
    speedMultiplier: 1.0
  });

  const resetGameEntities = () => {
    const vars = varsRef.current;
    vars.playerX = 195;
    vars.fuelPct = 100;
    vars.gameTimer = 0;
    vars.speedMultiplier = 1.0;
    
    // Spawn background stars
    const starArr = [];
    for (let i = 0; i < 40; i++) {
      starArr.push({
        x: Math.random() * 420,
        y: Math.random() * 320,
        speed: Math.random() * 1.5 + 0.5,
        size: Math.random() * 1.5 + 0.5
      });
    }
    vars.stars = starArr;
    vars.asteroids = [];
    vars.plasmas = [];
    setScore(0);
    setFuel(100);
  };

  const launchGame = () => {
    resetGameEntities();
    setIsPlaying(true);
    setGameState('playing');
    playSynth(300, 600, 0.25, 'triangle');
  };

  useEffect(() => {
    if (gameState !== 'playing') return;

    let animFrameId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const vars = varsRef.current;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') vars.keys.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd') vars.keys.right = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') vars.keys.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd') vars.keys.right = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Mouse movement listeners
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const relativeX = e.clientX - rect.left;
      if (relativeX > 0 && relativeX < canvas.width) {
        vars.playerX = Math.max(0, Math.min(canvas.width - vars.playerWidth, relativeX - vars.playerWidth / 2));
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const rect = canvas.getBoundingClientRect();
        const relativeX = e.touches[0].clientX - rect.left;
        if (relativeX > 0 && relativeX < canvas.width) {
          vars.playerX = Math.max(0, Math.min(canvas.width - vars.playerWidth, relativeX - vars.playerWidth / 2));
        }
      }
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('touchmove', handleTouchMove);

    const update = () => {
      vars.gameTimer++;
      
      // Speed multiplier increases as time moves forward
      vars.speedMultiplier = 1.0 + (vars.gameTimer / 1800); // increase difficulty

      // 1. Player Navigation
      if (vars.keys.left) {
        vars.playerX = Math.max(0, vars.playerX - 5);
      }
      if (vars.keys.right) {
        vars.playerX = Math.min(canvas.width - vars.playerWidth, vars.playerX + 5);
      }

      // 2. Deplete fuel slowly
      vars.fuelPct -= 0.05;
      setFuel(Math.max(0, Math.floor(vars.fuelPct)));

      if (vars.fuelPct <= 0) {
        setGameState('gameover');
        setIsPlaying(false);
        playSynth(150, 40, 0.5, 'sawtooth');
        onGameOver(score, 'cosmic-dodger');
        return;
      }

      // 3. Move background stars
      for (const star of vars.stars) {
        star.y += star.speed;
        if (star.y > canvas.height) {
          star.y = 0;
          star.x = Math.random() * canvas.width;
        }
      }

      // 4. Spawn Asteroids
      vars.asteroidSpawnTimer++;
      const spawnRate = Math.max(25, 60 - Math.floor(vars.gameTimer / 200));
      if (vars.asteroidSpawnTimer >= spawnRate) {
        vars.asteroidSpawnTimer = 0;
        vars.asteroids.push({
          x: Math.random() * (canvas.width - 20) + 10,
          y: -30,
          size: Math.random() * 20 + 12,
          speed: (Math.random() * 2.5 + 2) * vars.speedMultiplier,
          angle: 0,
          rotation: Math.random() * 0.04 - 0.02
        });
      }

      // 5. Spawn Plasma Fuel Cells
      vars.plasmaSpawnTimer++;
      if (vars.plasmaSpawnTimer >= 140) {
        vars.plasmaSpawnTimer = 0;
        vars.plasmas.push({
          x: Math.random() * (canvas.width - 20) + 10,
          y: -20,
          size: 8,
          speed: Math.random() * 1.5 + 2
        });
      }

      // 6. Move Asteroids & Collide
      for (let i = vars.asteroids.length - 1; i >= 0; i--) {
        const ast = vars.asteroids[i];
        ast.y += ast.speed;
        ast.angle += ast.rotation;

        // Out of bounds
        if (ast.y > canvas.height + 30) {
          vars.asteroids.splice(i, 1);
          setScore(prev => prev + 5); // Dodge grants points
          continue;
        }

        // Check crash with Starship (Player sits around Y: height - 50)
        const playerCenterY = canvas.height - 35;
        const playerCenterX = vars.playerX + vars.playerWidth / 2;
        const dist = Math.hypot(ast.x - playerCenterX, ast.y - playerCenterY);
        
        // Circular bounding box estimation
        if (dist < (ast.size / 2 + vars.playerWidth / 2.5)) {
          // Boom! Game Over on impact
          setGameState('gameover');
          setIsPlaying(false);
          playSynth(180, 20, 0.6, 'sawtooth');
          onGameOver(score, 'cosmic-dodger');
          return;
        }
      }

      // 7. Move Plasmas & Collect
      for (let i = vars.plasmas.length - 1; i >= 0; i--) {
        const plasma = vars.plasmas[i];
        plasma.y += plasma.speed;

        if (plasma.y > canvas.height + 20) {
          vars.plasmas.splice(i, 1);
          continue;
        }

        const playerCenterY = canvas.height - 35;
        const playerCenterX = vars.playerX + vars.playerWidth / 2;
        const dist = Math.hypot(plasma.x - playerCenterX, plasma.y - playerCenterY);

        if (dist < (plasma.size + vars.playerWidth / 2)) {
          // Collected!
          vars.plasmas.splice(i, 1);
          vars.fuelPct = Math.min(100, vars.fuelPct + 25);
          setScore(prev => prev + 20); // 20 bonus points
          setFuel(Math.floor(vars.fuelPct));
          playSynth(520, 880, 0.2, 'sine');
          continue;
        }
      }

      // DRAW
      ctx.fillStyle = '#020617'; // dark bg
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw background stars
      ctx.fillStyle = '#94a3b8';
      for (const star of vars.stars) {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw Plasmas (glowing amber cells)
      for (const pl of vars.plasmas) {
        ctx.fillStyle = '#fbbf24'; // amber-400
        ctx.shadowColor = '#d97706';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(pl.x, pl.y, pl.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // Draw Asteroids (detailed rocks)
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.5;
      for (const ast of vars.asteroids) {
        ctx.save();
        ctx.translate(ast.x, ast.y);
        ctx.rotate(ast.angle);
        
        ctx.shadowColor = '#000000';
        ctx.shadowBlur = 4;
        
        // Draw jagged polygon for rock feel
        ctx.beginPath();
        const r = ast.size / 2;
        ctx.moveTo(r, 0);
        for (let j = 1; j <= 6; j++) {
          const angle = (j * Math.PI) / 3;
          const wobble = r * (0.8 + Math.random() * 0.4);
          ctx.lineTo(wobble * Math.cos(angle), wobble * Math.sin(angle));
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.shadowBlur = 0;

      // Draw Starship (Glowing futuristic triangle)
      const shipY = canvas.height - 35;
      ctx.save();
      ctx.translate(vars.playerX, shipY);
      
      // Flame propulsion effect
      if (vars.gameTimer % 8 < 4) {
        ctx.fillStyle = '#f97316'; // orange flame
        ctx.beginPath();
        ctx.moveTo(10, 30);
        ctx.lineTo(15, 45);
        ctx.lineTo(20, 30);
        ctx.closePath();
        ctx.fill();
      }

      // Ship body
      ctx.fillStyle = '#a855f7'; // purple-500
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2;
      ctx.shadowColor = '#c084fc';
      ctx.shadowBlur = 8;
      
      ctx.beginPath();
      ctx.moveTo(15, 0); // nose tip
      ctx.lineTo(0, 30); // left tail
      ctx.lineTo(30, 30); // right tail
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      ctx.shadowBlur = 0;

      animFrameId = requestAnimationFrame(update);
    };

    animFrameId = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(animFrameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('touchmove', handleTouchMove);
    };
  }, [gameState, score]);

  return (
    <div id="cosmic-dodger-stage" className="flex flex-col items-center p-4 bg-slate-900 border border-purple-500/10 rounded-2xl max-w-lg mx-auto shadow-2xl">
      
      {/* HUD Panel */}
      <div className="w-full flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
        <div className="flex gap-4">
          <div className="flex flex-col">
            <span className="text-[10px] font-mono text-slate-500">PLASMA METERS</span>
            <span className="text-xl font-mono font-black text-purple-400">{score}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-mono text-slate-500">HIGH DISTANCE</span>
            <span className="text-xl font-mono font-black text-slate-400">{highScore}</span>
          </div>
        </div>

        {/* Fuel Gauge */}
        <div className="flex flex-col items-end w-32">
          <div className="flex justify-between w-full text-[9px] font-mono text-slate-500">
            <span>FUEL RESERVE</span>
            <span className={fuel < 30 ? 'text-rose-400 font-bold' : 'text-emerald-400'}>{fuel}%</span>
          </div>
          <div className="w-full h-2 bg-slate-950 border border-slate-800 rounded mt-1 overflow-hidden">
            <div 
              className={`h-full rounded-full transition-all duration-100 ${
                fuel < 30 ? 'bg-rose-500 animate-pulse' : 'bg-gradient-to-r from-purple-500 to-pink-500'
              }`}
              style={{ width: `${fuel}%` }}
            />
          </div>
        </div>

        {/* Audio Toggle */}
        <button 
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </div>

      {/* Screen Frame */}
      <div className="relative border-2 border-purple-500/20 rounded-xl overflow-hidden bg-slate-950 shadow-[0_0_20px_rgba(168,85,247,0.1)]">
        <canvas 
          ref={canvasRef} 
          width={420} 
          height={320} 
          className="block max-w-full"
        />

        {/* Overlays */}
        {gameState !== 'playing' && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm p-6 text-center">
            {gameState === 'idle' && (
              <div className="space-y-4">
                <div className="p-3 bg-purple-500/10 rounded-full border border-purple-500/20 max-w-fit mx-auto animate-pulse">
                  <Flame className="h-8 w-8 text-purple-400" />
                </div>
                <div>
                  <h3 className="text-lg font-sans font-black text-white uppercase tracking-wider">COSMIC DODGER DEEP SPACE</h3>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1">
                    Dodge incoming high-speed asteroids, and harvest glowing golden plasma cells to keep your rocket fuel from hitting 0%!
                  </p>
                </div>
                <button
                  onClick={launchGame}
                  className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 text-slate-950 rounded-lg font-sans font-bold text-sm tracking-wider hover:brightness-110 shadow-lg"
                >
                  <Play className="h-4.5 w-4.5 fill-slate-950" /> LAUNCH STARSHIP
                </button>
              </div>
            )}

            {gameState === 'gameover' && (
              <div className="space-y-4">
                <h3 className="text-2xl font-mono font-black text-rose-500 tracking-wider">HULL DISINTEGRATED</h3>
                <div className="space-y-1">
                  <p className="text-xs text-slate-400">FINAL DISTANCE SCORE</p>
                  <p className="text-3xl font-mono font-black text-purple-400">{score}</p>
                </div>
                <button
                  onClick={launchGame}
                  className="flex items-center gap-2 px-5 py-2 bg-slate-900 border border-slate-800 hover:border-purple-500/30 text-white rounded-lg font-sans font-bold text-xs hover:bg-slate-850 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" /> LAUNCH SPARE SHIP
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="w-full flex justify-between items-center text-[10px] font-mono text-slate-500 pt-3 mt-3 border-t border-slate-800">
        <span>🖱️ Slide Mouse / Swipe to steer</span>
        <span>⌨️ Left/Right Arrow Keys</span>
      </div>
    </div>
  );
}
