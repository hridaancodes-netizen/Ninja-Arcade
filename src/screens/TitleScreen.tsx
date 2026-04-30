import { useEffect } from 'react';
import { motion } from 'motion/react';
import { Play, Trophy } from 'lucide-react';

interface TitleScreenProps {
  onStart: () => void;
  onViewLeaderboard: () => void;
}

export default function TitleScreen({ onStart, onViewLeaderboard }: TitleScreenProps) {
  // Handle "Press Any Key" to start
  useEffect(() => {
    const handleKeydown = () => {
      onStart();
    };
    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  }, [onStart]);

  return (
    <div className="flex flex-col items-center justify-center w-full h-full bg-[radial-gradient(circle_at_center,_var(--color-naruto-blue)_0%,_#000_100%)] relative">
      {/* Marquee Header */}
      <div className="absolute top-0 w-full bg-naruto-orange py-2 overflow-hidden border-b-4 border-white z-10">
        <div className="flex whitespace-nowrap animate-marquee">
          <span className="text-sm mx-4">INSERT COIN TO START JOURNEY...</span>
          <span className="text-sm mx-4">BECOME THE HOKAGE!</span>
          <span className="text-sm mx-4">UNLEASH YOUR NINDŌ!</span>
          <span className="text-sm mx-4">INSERT COIN TO START JOURNEY...</span>
          <span className="text-sm mx-4">BECOME THE HOKAGE!</span>
          <span className="text-sm mx-4">UNLEASH YOUR NINDŌ!</span>
        </div>
      </div>

      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="text-center relative z-10"
      >
        <h1 className="text-6xl md:text-8xl font-bold arcade-text-shadow mb-2 italic tracking-tighter">
          NINJA ARCADE
        </h1>
        <h2 className="text-2xl md:text-3xl text-naruto-orange animate-pulse">
          SHINOBI RUN
        </h2>
        
        {/* Aesthetic Band */}
        <div className="h-1 w-full bg-white my-8 flex items-center justify-center">
            <div className="bg-naruto-red px-4 border-x-4 border-white text-xs py-1">GENIN EDITION</div>
        </div>
      </motion.div>

      <div className="flex flex-col gap-6 mt-12 w-64 z-10">
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onStart();
          }}
          className="btn-arcade flex items-center justify-center gap-4 group cursor-pointer"
        >
          <Play size={20} fill="currentColor" />
          START GAME
        </button>
        
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onViewLeaderboard();
          }}
          className="btn-arcade bg-blue-600 hover:bg-blue-800 flex items-center justify-center gap-4 cursor-pointer"
        >
          <Trophy size={20} />
          LEADERBOARD
        </button>
      </div>

      <div className="absolute bottom-8 text-[10px] text-gray-500 flex flex-col gap-2 items-center z-10">
        <p>© 2026 HIDDEN LEAF STUDIOS</p>
        <p className="animate-bounce">PRESS ANY KEY</p>
      </div>

      {/* Decorative corners */}
      <div className="absolute top-12 left-12 w-16 h-16 border-t-8 border-l-8 border-naruto-orange pointer-events-none" />
      <div className="absolute top-12 right-12 w-16 h-16 border-t-8 border-r-8 border-naruto-orange pointer-events-none" />
      <div className="absolute bottom-12 left-12 w-16 h-16 border-b-8 border-l-8 border-naruto-orange pointer-events-none" />
      <div className="absolute bottom-12 right-12 w-16 h-16 border-b-8 border-r-8 border-naruto-orange pointer-events-none" />
    </div>
  );
}
