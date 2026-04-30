import { useEffect, useState } from 'react';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion } from 'motion/react';
import { ArrowLeft, Trophy, Medal, User } from 'lucide-react';
import { cn } from '../lib/utils';
import { handleFirestoreError, OperationType } from '../lib/firestore-errors';

interface ScoreEntry {
  id: string;
  playerName: string;
  score: number;
  character: string;
  timestamp: any;
}

export default function LeaderboardScreen({ onBack }: { onBack: () => void }) {
  const [scores, setScores] = useState<ScoreEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchScores() {
      const path = 'leaderboard';
      try {
        const q = query(collection(db, path), orderBy('score', 'desc'), limit(10));
        const snapshot = await getDocs(q);
        const fetchedScores = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as ScoreEntry[];
        setScores(fetchedScores);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, path);
      } finally {
        setLoading(false);
      }
    }
    fetchScores();
  }, []);

  return (
    <div className="w-full h-full bg-[#0a0a1a] p-8 flex flex-col items-center">
      <div className="w-full max-w-4xl flex items-center justify-between mb-12">
        <button 
          onClick={onBack}
          className="p-3 border-2 border-white hover:bg-white hover:text-black transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-5xl arcade-text-shadow">HALL OF FAME</h1>
        <div className="w-12 h-12" /> {/* alignment spacer */}
      </div>

      <div className="w-full max-w-3xl flex-1 flex flex-col gap-4 overflow-y-auto pr-4 scrollbar-hide">
        {loading ? (
          <div className="flex flex-col items-center justify-center p-20 gap-4">
             <div className="w-12 h-12 border-4 border-naruto-orange border-t-transparent animate-spin" />
             <p className="text-xl animate-pulse">RECALLING MISSION LOGS...</p>
          </div>
        ) : scores.length === 0 ? (
          <div className="text-center p-20 border-2 border-dashed border-white/20">
            <Trophy size={48} className="mx-auto mb-4 text-gray-500" />
            <p className="text-xl text-gray-500">NO SHINOBI LEGENDS RECORDED YET</p>
            <p className="text-xs mt-2 text-gray-600">BE THE FIRST TO CARVE YOUR NAME ON THE HOKAGE ROCK</p>
          </div>
        ) : (
          scores.map((score, index) => (
            <motion.div
              key={score.id}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: index * 0.1 }}
              className={cn(
                "flex items-center gap-6 p-4 border-2 transition-all",
                index === 0 ? "border-naruto-orange bg-naruto-orange/10 scale-105" : "border-white/10 bg-white/5",
                index === 1 ? "border-gray-400" : "",
                index === 2 ? "border-amber-700" : ""
              )}
            >
              <div className="w-12 text-center text-2xl font-bold flex items-center justify-center">
                {index === 0 && <Trophy className="text-yellow-400" size={32} />}
                {index === 1 && <Medal className="text-gray-300" size={28} />}
                {index === 2 && <Medal className="text-amber-700" size={28} />}
                {index > 2 && <span className="text-gray-500">#{index + 1}</span>}
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-3">
                   <User size={16} className="text-naruto-orange" />
                   <span className="text-xl uppercase tracking-wider">{score.playerName}</span>
                </div>
                <div className="text-[8px] text-gray-500 mt-1 uppercase">
                    Shinobi: {score.character} • {new Date(score.timestamp?.seconds * 1000).toLocaleDateString()}
                </div>
              </div>

              <div className="text-3xl text-right font-bold tabular-nums text-white arcade-text-shadow">
                {score.score.toLocaleString()}
              </div>
            </motion.div>
          ))
        )}
      </div>

      <div className="mt-8 text-[10px] text-gray-600 uppercase tracking-[0.4em]">
         Scroll to view more legends
      </div>
    </div>
  );
}
