import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Zap, Disc, Pause, RotateCcw, Home, Loader2 } from 'lucide-react';
import { initGame, GameInstance } from '../game/engine';
import { db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';

interface GameScreenProps {
  character: string;
  onGameOver: () => void;
  onQuit: () => void;
}

export default function GameScreen({ character, onGameOver, onQuit }: GameScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameInstance | null>(null);
  const [hudData, setHudData] = useState({
    score: 0,
    lives: 3,
    energy: 100,
    distance: 0,
    shurikens: 10,
    isGameOver: false,
    finalScore: 0
  });
  const [isPaused, setIsPaused] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [playerName, setPlayerName] = useState('');

  useEffect(() => {
    if (!canvasRef.current) return;

    const engine = initGame(canvasRef.current, character, {
      onUpdate: (data) => setHudData(prev => ({ ...prev, ...data })),
      onGameOver: (score) => {
        setHudData(prev => ({ ...prev, isGameOver: true, finalScore: score }));
      }
    });

    engineRef.current = engine;
    engine.start();

    return () => engine.destroy();
  }, [character]);

  const togglePause = () => {
    if (isPaused) {
      engineRef.current?.resume();
    } else {
      engineRef.current?.pause();
    }
    setIsPaused(!isPaused);
  };

  const saveScore = async () => {
    if (!playerName.trim()) return alert("Enter your shinobi name!");
    setIsSaving(true);
    const path = 'leaderboard';
    try {
      await addDoc(collection(db, path), {
        playerName: playerName.trim(),
        score: hudData.finalScore,
        character: character,
        timestamp: serverTimestamp()
      });
      onGameOver();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, path);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="relative w-full h-full bg-black flex items-center justify-center">
      {/* Game Canvas */}
      <div className="relative ring-4 ring-white shadow-[0_0_50px_rgba(255,255,255,0.2)]">
        <canvas 
          ref={canvasRef} 
          width={800} 
          height={450} 
          className="bg-[#1a1a2e] cursor-none touch-none image-pixelated"
          style={{ imageRendering: 'pixelated' }}
        />
        
        {/* HUD Top Left */}
        <div className="absolute top-4 left-4 flex flex-col gap-2 drop-shadow-[0_2px_2px_rgba(0,0,0,1)]">
          <div className="flex items-center gap-4">
            <div className="flex gap-1">
              {[...Array(3)].map((_, i) => (
                <Heart key={i} size={18} fill={i < hudData.lives ? "#ff0000" : "none"} color={i < hudData.lives ? "#ff0000" : "#555"} />
              ))}
            </div>
            <div className="text-xl text-yellow-400">SCORE: {Math.floor(hudData.score).toString().padStart(6, '0')}</div>
          </div>
          
          <div className="flex items-center gap-2">
            <Zap size={14} className="text-blue-400" />
            <div className="w-32 h-3 bg-black border border-white/30 overflow-hidden">
               <motion.div 
                 animate={{ width: `${hudData.energy}%` }}
                 className="h-full bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.5)]"
               />
            </div>
          </div>
        </div>

        {/* HUD Top Right */}
        <div className="absolute top-4 right-4 text-right drop-shadow-[0_2px_2px_rgba(0,0,0,1)]">
          <div className="text-sm text-gray-400 uppercase">Distance</div>
          <div className="text-2xl">{Math.floor(hudData.distance)}m</div>
          <div className="flex items-center justify-end gap-2 mt-2">
            <Disc size={18} className="text-naruto-orange" />
            <span className="text-xl">x{hudData.shurikens}</span>
          </div>
        </div>

        {/* Controls Hint */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[8px] text-white/40 uppercase tracking-widest">
            SPACE: JUMP | X: SHURIKEN | Z: JUTSU | P: PAUSE
        </div>

        {/* Pause Button */}
        <button 
          onClick={togglePause}
          className="absolute top-4 right-1/2 translate-x-1/2 p-2 bg-black/60 border border-white/20 hover:bg-white hover:text-black transition-colors"
        >
          {isPaused ? <PlayIcon size={20} /> : <Pause size={20} />}
        </button>
      </div>

      {/* Pause Menu */}
      <AnimatePresence>
        {isPaused && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 bg-black/80 flex items-center justify-center p-4 border-4 border-white m-4"
          >
            <div className="arcade-card w-80 text-center">
              <h2 className="text-3xl mb-8 arcade-text-shadow uppercase tracking-widest">PAUSED</h2>
              <div className="flex flex-col gap-4">
                <button onClick={togglePause} className="btn-arcade">RESUME</button>
                <button onClick={() => window.location.reload()} className="btn-arcade bg-blue-600">RESTART</button>
                <button onClick={onQuit} className="btn-arcade bg-naruto-red">QUIT</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game Over Screen */}
      <AnimatePresence>
        {hudData.isGameOver && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 z-[100] bg-naruto-blue/95 flex items-center justify-center p-8 overflow-y-auto"
          >
            <div className="arcade-card max-w-lg w-full text-center">
              <motion.h2 
                initial={{ y: -20 }}
                animate={{ y: 0 }}
                className="text-4xl md:text-5xl mb-2 text-naruto-red italic arcade-text-shadow uppercase font-bold"
              >
                MISSION FAILED
              </motion.h2>
              <p className="text-xs text-gray-300 mb-8 tracking-[0.2em] uppercase">The road of a ninja is long and arduous</p>
              
              <div className="bg-black/60 p-6 rounded-lg border-2 border-white/10 mb-8 space-y-4">
                <div className="flex justify-between items-center border-b border-white/10 pb-2">
                  <span className="text-[10px] uppercase text-gray-500">Distance</span>
                  <span className="text-2xl text-yellow-400">{Math.floor(hudData.distance)}m</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[10px] uppercase text-gray-500">Final Score</span>
                  <span className="text-4xl arcade-text-shadow text-white leading-none">{hudData.finalScore}</span>
                </div>
              </div>

              {!isSaving ? (
                <div className="mb-6">
                  <label className="block text-[10px] text-gray-400 mb-2 uppercase text-left ml-1">Enter your Shinobi name:</label>
                  <input 
                    type="text" 
                    maxLength={15}
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value.toUpperCase())}
                    placeholder="NAME..."
                    className="w-full bg-black border-4 border-white p-3 text-xl focus:outline-none focus:border-naruto-orange uppercase mb-4"
                  />
                  <button 
                    disabled={!playerName.trim()}
                    onClick={saveScore} 
                    className="w-full btn-arcade mb-4 disabled:opacity-50 disabled:grayscale transition-all"
                  >
                    REGISTER HERO
                  </button>
                </div>
              ) : (
                <div className="mb-6 flex flex-col items-center justify-center gap-4 py-8">
                  <Loader2 className="animate-spin text-naruto-orange" size={48} />
                  <p className="text-sm">TRANSMITTING TO THE SCROLLS...</p>
                </div>
              )}

              <div className="flex gap-4">
                 <button onClick={() => window.location.reload()} className="flex-1 bg-white text-black font-bold py-3 hover:bg-naruto-orange hover:text-white transition-colors flex items-center justify-center gap-2 text-xs">
                   <RotateCcw size={14} /> RETRY
                 </button>
                 <button onClick={onQuit} className="flex-1 bg-white text-black font-bold py-3 hover:bg-naruto-red hover:text-white transition-colors flex items-center justify-center gap-2 text-xs">
                   <Home size={14} /> ABANDON
                 </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function PlayIcon({ size }: { size: number }) {
    return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M5 3l14 9-14 9V3z"/></svg>
}
