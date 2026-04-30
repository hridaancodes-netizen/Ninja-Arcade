import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Zap, Target, Shield } from 'lucide-react';
import { cn } from '../lib/utils';

interface Character {
  id: string;
  name: string;
  color: string;
  ability: string;
  icon: any;
  description: string;
  stats: {
    speed: number;
    jump: number;
    jutsu: number;
  };
}

const characters: Character[] = [
  {
    id: 'Naruto',
    name: 'NARUTO',
    color: 'bg-naruto-orange',
    ability: 'SHADOW CLONE',
    icon: Zap,
    description: 'Balanced warrior with double jump and cloning ability.',
    stats: { speed: 7, jump: 9, jutsu: 8 }
  },
  {
    id: 'Sasuke',
    name: 'SASUKE',
    color: 'bg-blue-600',
    ability: 'CHIDORI DASH',
    icon: Target,
    description: 'Fast attacker with a powerful dash jutsu.',
    stats: { speed: 9, jump: 7, jutsu: 9 }
  },
  {
    id: 'Sakura',
    name: 'SAKURA',
    color: 'bg-pink-500',
    ability: 'HEALING BURST',
    icon: Shield,
    description: 'High endurance and powerful radial attacks.',
    stats: { speed: 6, jump: 6, jutsu: 10 }
  }
];

interface CharacterSelectProps {
  onSelect: (id: string) => void;
  onBack: () => void;
}

export default function CharacterSelect({ onSelect, onBack }: CharacterSelectProps) {
  const [hovered, setHovered] = useState<string | null>(null);

  return (
    <div className="w-full h-full bg-[#0a0a1a] p-8 flex flex-col overflow-y-auto">
      <div className="flex items-center gap-4 mb-12">
        <button 
          onClick={onBack}
          className="p-2 border-2 border-white hover:bg-white hover:text-black transition-colors"
        >
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-4xl arcade-text-shadow">SELECT YOUR NINJA</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 flex-1 items-center max-w-6xl mx-auto w-full">
        {characters.map((char) => (
          <motion.div
            key={char.id}
            whileHover={{ scale: 1.05, y: -10 }}
            onMouseEnter={() => setHovered(char.id)}
            onMouseLeave={() => setHovered(null)}
            onClick={() => onSelect(char.id)}
            className={cn(
              "arcade-card cursor-pointer group h-full flex flex-col min-h-[400px]",
              hovered === char.id ? "border-white" : "border-naruto-orange"
            )}
          >
            {/* Portrait placeholder */}
            <div className={cn("w-full aspect-square mb-4 flex items-center justify-center border-4 border-black relative bg-black/40", char.color)}>
               <char.icon size={64} className="text-white animate-pulse" />
               <div className="absolute bottom-0 left-0 w-full bg-black/60 p-2 text-[10px] text-center border-t-2 border-black">
                 {char.ability}
               </div>
            </div>

            <h3 className="text-2xl mb-2">{char.name}</h3>
            <p className="text-[10px] text-gray-300 leading-relaxed mb-6 flex-1">
              {char.description}
            </p>

            <div className="space-y-3">
              {Object.entries(char.stats).map(([label, value]) => (
                <div key={label} className="space-y-1">
                  <div className="flex justify-between text-[8px] uppercase">
                    <span>{label}</span>
                    <span>{value}/10</span>
                  </div>
                  <div className="h-2 bg-black border border-white/20">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${value * 10}%` }}
                      className={cn("h-full", char.color)} 
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t-2 border-black text-center text-xs opacity-0 group-hover:opacity-100 transition-opacity">
              PRESS START
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
