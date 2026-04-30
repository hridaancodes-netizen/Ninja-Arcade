import { useState, useEffect } from 'react';
import TitleScreen from './screens/TitleScreen';
import CharacterSelect from './screens/CharacterSelect';
import GameScreen from './screens/GameScreen';
import LeaderboardScreen from './screens/LeaderboardScreen';
import { motion, AnimatePresence } from 'motion/react';

export type GameState = 'TITLE' | 'SELECT' | 'PLAYING' | 'LEADERBOARD';

export default function App() {
  const [gameState, setGameState] = useState<GameState>('TITLE');
  const [selectedCharacter, setSelectedCharacter] = useState<string | null>(null);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black text-white select-none">
      {/* CRT Effects */}
      <div className="crt-overlay pointer-events-none" />
      <div className="absolute inset-0 bg-blue-500/5 flicker pointer-events-none z-[998]" />

      <AnimatePresence mode="wait">
        {gameState === 'TITLE' && (
          <motion.div
            key="title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full"
          >
            <TitleScreen 
              onStart={() => setGameState('SELECT')} 
              onViewLeaderboard={() => setGameState('LEADERBOARD')}
            />
          </motion.div>
        )}

        {gameState === 'SELECT' && (
          <motion.div
            key="select"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ type: 'spring', damping: 20 }}
            className="w-full h-full"
          >
            <CharacterSelect 
              onSelect={(char) => {
                setSelectedCharacter(char);
                setGameState('PLAYING');
              }}
              onBack={() => setGameState('TITLE')}
            />
          </motion.div>
        )}

        {gameState === 'PLAYING' && (
          <motion.div
            key="game"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="w-full h-full"
          >
            <GameScreen 
              character={selectedCharacter || 'Naruto'} 
              onGameOver={() => setGameState('LEADERBOARD')}
              onQuit={() => setGameState('TITLE')}
            />
          </motion.div>
        )}

        {gameState === 'LEADERBOARD' && (
          <motion.div
            key="leaderboard"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            className="w-full h-full"
          >
            <LeaderboardScreen onBack={() => setGameState('TITLE')} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
