import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Volume2, VolumeX, Award, Heart } from 'lucide-react';

interface NeonBounceGameProps {
  onGameOver: (score: number, gameId: string) => void;
  highScore: number;
}

export default function NeonBounceGame({ onGameOver, highScore }: NeonBounceGameProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [gameState, setGameState] = useState<'idle' | 'playing' | 'gameover' | 'victory'>('idle');
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Audio Context for synthesizer
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Play synthetic sound effect
  const playBeep = (freq: number, duration: number, type: 'sine' | 'square' | 'triangle' | 'sawtooth' = 'sine') => {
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
      gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
      // Exponential decay
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio Context init failed:", e);
    }
  };

  // Game variable refs to prevent React re-render bottleneck
  const varsRef = useRef({
    paddleX: 180,
    paddleWidth: 80,
    paddleHeight: 10,
    ballX: 220,
    ballY: 260,
    ballSpeedX: 3,
    ballSpeedY: -3,
    ballRadius: 6,
    bricks: [] as { x: number; y: number; active: boolean; color: string }[],
    brickRows: 4,
    brickCols: 6,
    brickWidth: 60,
    brickHeight: 15,
    brickPadding: 8,
    brickOffsetTop: 30,
    brickOffsetLeft: 20,
    keys: { left: false, right: false }
  });

  const initBricks = () => {
    const vars = varsRef.current;
    const neonColors = ['#06b6d4', '#10b981', '#f59e0b', '#ec4899'];
    const brickArr = [];
    for (let r = 0; r < vars.brickRows; r++) {
      for (let c = 0; c < vars.brickCols; c++) {
        brickArr.push({
          x: c * (vars.brickWidth + vars.brickPadding) + vars.brickOffsetLeft,
          y: r * (vars.brickHeight + vars.brickPadding) + vars.brickOffsetTop,
          active: true,
          color: neonColors[r % neonColors.length]
        });
      }
    }
    vars.bricks = brickArr;
  };

  const resetGameEntities = () => {
    const vars = varsRef.current;
    vars.paddleX = 180;
    vars.ballX = 220;
    vars.ballY = 260;
    vars.ballSpeedX = 3 * (Math.random() > 0.5 ? 1 : -1);
    vars.ballSpeedY = -3.5;
    initBricks();
    setScore(0);
    setLives(3);
  };

  const launchGame = () => {
    resetGameEntities();
    setIsPlaying(true);
    setGameState('playing');
    playBeep(440, 0.2, 'sine');
  };

  // Main Loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    let animFrameId: number;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const vars = varsRef.current;

    // Listeners for paddle keyboard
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

    // Mouse movement listener inside canvas
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const relativeX = e.clientX - rect.left;
      if (relativeX > 0 && relativeX < canvas.width) {
        vars.paddleX = Math.max(0, Math.min(canvas.width - vars.paddleWidth, relativeX - vars.paddleWidth / 2));
      }
    };

    // Touch support for mobile devices
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        const rect = canvas.getBoundingClientRect();
        const relativeX = e.touches[0].clientX - rect.left;
        if (relativeX > 0 && relativeX < canvas.width) {
          vars.paddleX = Math.max(0, Math.min(canvas.width - vars.paddleWidth, relativeX - vars.paddleWidth / 2));
        }
      }
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('touchmove', handleTouchMove);

    const update = () => {
      // 1. Move Paddle
      if (vars.keys.left) {
        vars.paddleX = Math.max(0, vars.paddleX - 6);
      }
      if (vars.keys.right) {
        vars.paddleX = Math.min(canvas.width - vars.paddleWidth, vars.paddleX + 6);
      }

      // 2. Move Ball
      vars.ballX += vars.ballSpeedX;
      vars.ballY += vars.ballSpeedY;

      // 3. Collision - Walls
      if (vars.ballX + vars.ballRadius > canvas.width) {
        vars.ballX = canvas.width - vars.ballRadius;
        vars.ballSpeedX = -vars.ballSpeedX;
        playBeep(260, 0.08, 'triangle');
      }
      if (vars.ballX - vars.ballRadius < 0) {
        vars.ballX = vars.ballRadius;
        vars.ballSpeedX = -vars.ballSpeedX;
        playBeep(260, 0.08, 'triangle');
      }
      if (vars.ballY - vars.ballRadius < 0) {
        vars.ballY = vars.ballRadius;
        vars.ballSpeedY = -vars.ballSpeedY;
        playBeep(260, 0.08, 'triangle');
      }

      // 4. Collision - Paddle
      if (
        vars.ballY + vars.ballRadius >= canvas.height - 20 &&
        vars.ballY - vars.ballRadius <= canvas.height - 10 &&
        vars.ballX >= vars.paddleX &&
        vars.ballX <= vars.paddleX + vars.paddleWidth
      ) {
        // Adjust bounce angle based on where ball hits paddle
        const hitPoint = (vars.ballX - (vars.paddleX + vars.paddleWidth / 2)) / (vars.paddleWidth / 2);
        vars.ballSpeedX = hitPoint * 4.5;
        vars.ballSpeedY = -Math.abs(vars.ballSpeedY);
        playBeep(320, 0.1, 'sine');
      }

      // 5. Collision - Bricks
      let activeBricksLeft = false;
      for (const brick of vars.bricks) {
        if (!brick.active) continue;
        activeBricksLeft = true;

        if (
          vars.ballX + vars.ballRadius >= brick.x &&
          vars.ballX - vars.ballRadius <= brick.x + vars.brickWidth &&
          vars.ballY + vars.ballRadius >= brick.y &&
          vars.ballY - vars.ballRadius <= brick.y + vars.brickHeight
        ) {
          brick.active = false;
          vars.ballSpeedY = -vars.ballSpeedY;
          setScore(prev => {
            const newScore = prev + 10;
            // Slightly speed up ball
            vars.ballSpeedY = vars.ballSpeedY * 1.02;
            vars.ballSpeedX = vars.ballSpeedX * 1.02;
            return newScore;
          });
          playBeep(520, 0.12, 'sawtooth');
          break; // break brick check loop for this frame
        }
      }

      // If no bricks are active, it is a VICTORY
      if (!activeBricksLeft) {
        setGameState('victory');
        setIsPlaying(false);
        playBeep(880, 0.4, 'sine');
        onGameOver(score + 100, 'neon-bounce'); // Bonus 100 on victory
        return;
      }

      // 6. Ball drops below screen (Miss/Death)
      if (vars.ballY + vars.ballRadius > canvas.height) {
        setLives(prev => {
          const rem = prev - 1;
          if (rem <= 0) {
            setGameState('gameover');
            setIsPlaying(false);
            playBeep(180, 0.4, 'sawtooth');
            onGameOver(score, 'neon-bounce');
          } else {
            // Reset ball position
            vars.ballX = vars.paddleX + vars.paddleWidth / 2;
            vars.ballY = canvas.height - 35;
            vars.ballSpeedX = 3 * (Math.random() > 0.5 ? 1 : -1);
            vars.ballSpeedY = -3.5;
            playBeep(120, 0.25, 'triangle');
          }
          return rem;
        });
        if (lives - 1 <= 0) return; // avoid drawing loop continuation on death
      }

      // DRAW
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Grid background effect
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Bricks
      for (const brick of vars.bricks) {
        if (!brick.active) continue;
        ctx.fillStyle = brick.color;
        ctx.shadowColor = brick.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.roundRect(brick.x, brick.y, vars.brickWidth, vars.brickHeight, 3);
        ctx.fill();
      }
      ctx.shadowBlur = 0; // reset shadow

      // Paddle
      ctx.fillStyle = '#22d3ee'; // cyan-400
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.roundRect(vars.paddleX, canvas.height - 20, vars.paddleWidth, vars.paddleHeight, 4);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Ball
      ctx.fillStyle = '#f43f5e'; // rose-500
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(vars.ballX, vars.ballY, vars.ballRadius, 0, Math.PI * 2);
      ctx.fill();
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
  }, [gameState, score, lives]);

  return (
    <div id="neon-bounce-stage" className="flex flex-col items-center p-4 bg-slate-900 border border-cyan-500/10 rounded-2xl max-w-lg mx-auto shadow-2xl">
      {/* HUD Header */}
      <div className="w-full flex items-center justify-between pb-3 mb-3 border-b border-slate-800">
        <div className="flex gap-4">
          <div className="flex flex-col">
            <span className="text-[10px] font-mono text-slate-500">SCORE</span>
            <span className="text-xl font-mono font-black text-cyan-400">{score}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-mono text-slate-500">HIGH SCORE</span>
            <span className="text-xl font-mono font-black text-slate-400">{highScore}</span>
          </div>
        </div>

        {/* Lives */}
        <div className="flex items-center gap-1">
          {[...Array(3)].map((_, i) => (
            <Heart 
              key={i} 
              className={`h-5 w-5 ${
                i < lives ? 'text-rose-500 fill-rose-500 animate-pulse' : 'text-slate-700'
              }`} 
            />
          ))}
        </div>

        {/* Audio Toggle */}
        <button 
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="p-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
        >
          {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
      </div>

      {/* Main Canvas View */}
      <div className="relative border-2 border-cyan-500/20 rounded-xl overflow-hidden bg-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.1)]">
        <canvas 
          ref={canvasRef} 
          width={420} 
          height={320} 
          className="block max-w-full"
        />

        {/* Overlay screens based on state */}
        {gameState !== 'playing' && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-sm p-6 text-center">
            {gameState === 'idle' && (
              <div className="space-y-4">
                <div className="p-3 bg-cyan-500/10 rounded-full border border-cyan-500/20 max-w-fit mx-auto shadow-inner animate-bounce">
                  <Award className="h-8 w-8 text-cyan-400" />
                </div>
                <div>
                  <h3 className="text-lg font-sans font-black text-white uppercase tracking-wider">NEON BOUNCE BRICK BREAKER</h3>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1">
                    Destroy all neon tiles, protect your capsule, and secure the higher rankings. Track bounces with your mouse, arrow keys, or swipe!
                  </p>
                </div>
                <button
                  onClick={launchGame}
                  className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-teal-500 text-slate-950 rounded-lg font-sans font-bold text-sm tracking-wider hover:brightness-110 shadow-lg shadow-cyan-950/40 cursor-pointer"
                >
                  <Play className="h-4.5 w-4.5 fill-slate-950" /> START PING-PONG
                </button>
              </div>
            )}

            {gameState === 'gameover' && (
              <div className="space-y-4">
                <h3 className="text-2xl font-mono font-black text-rose-500 tracking-wider">SHIELDS EXHAUSTED</h3>
                <div className="space-y-1">
                  <p className="text-xs text-slate-400">YOUR RETRO SCORE</p>
                  <p className="text-3xl font-mono font-black text-cyan-400">{score}</p>
                </div>
                <button
                  onClick={launchGame}
                  className="flex items-center gap-2 px-5 py-2 bg-slate-900 border border-slate-800 hover:border-cyan-500/30 text-white rounded-lg font-sans font-bold text-xs hover:bg-slate-850 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" /> REBOOT MISSION
                </button>
              </div>
            )}

            {gameState === 'victory' && (
              <div className="space-y-4">
                <h3 className="text-2xl font-mono font-black text-emerald-400 tracking-wider">CIRCUIT CLEARED!</h3>
                <div className="space-y-1">
                  <p className="text-xs text-slate-400">TOTAL SCORE WITH VICTORY BONUS</p>
                  <p className="text-3xl font-mono font-black text-emerald-300">{score + 100}</p>
                </div>
                <button
                  onClick={launchGame}
                  className="flex items-center gap-2 px-5 py-2 bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 rounded-lg font-sans font-bold text-xs hover:bg-emerald-500/30 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" /> NEXT WAVE
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Control Tips Footer */}
      <div className="w-full flex justify-between items-center text-[10px] font-mono text-slate-500 pt-3 mt-3 border-t border-slate-800">
        <span>🖱️ Drag Mouse / Swipe to slide paddle</span>
        <span>⌨️ A/D or Left/Right Keys</span>
      </div>
    </div>
  );
}
