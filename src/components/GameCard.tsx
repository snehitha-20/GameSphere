import React from "react";
import { Link } from "react-router-dom";
import { Game } from "../types";
import { Play, Users, Cpu, Trophy } from "lucide-react";
import { motion } from "motion/react";

interface GameCardProps {
  game: Game;
}

const GameCard: React.FC<GameCardProps> = ({ game }) => {
  return (
    <motion.div
      whileHover={{ y: -8 }}
      className="group relative bg-[#151515] rounded-2xl overflow-hidden border border-white/5 hover:border-emerald-500/30 transition-all duration-300"
    >
      <div className="aspect-video overflow-hidden relative">
        <img
          src={game.image}
          alt={game.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#151515] via-transparent to-transparent opacity-60" />
        
        <div className="absolute top-3 left-3 flex gap-2">
          <span className="px-2 py-1 bg-black/60 backdrop-blur-md rounded-md text-[10px] font-bold uppercase tracking-wider border border-white/10 flex items-center gap-1">
            {game.type === "AI" ? <Cpu className="w-3 h-3 text-emerald-400" /> : <Users className="w-3 h-3 text-blue-400" />}
            {game.type}
          </span>
          <span className="px-2 py-1 bg-black/60 backdrop-blur-md rounded-md text-[10px] font-bold uppercase tracking-wider border border-white/10">
            {game.category}
          </span>
        </div>
      </div>

      <div className="p-5">
        <h3 className="text-lg font-bold mb-2 group-hover:text-emerald-400 transition-colors">{game.name}</h3>
        <p className="text-sm text-gray-400 line-clamp-2 mb-6 h-10">
          {game.description}
        </p>

        <div className="flex items-center justify-between">
          <Link
            to={`/play/${game.id}`}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-emerald-500 hover:text-black rounded-xl text-sm font-bold transition-all"
          >
            <Play className="w-4 h-4 fill-current" />
            Play Now
          </Link>
          
          <div className="flex items-center gap-1 text-gray-500">
            <Trophy className="w-4 h-4" />
            <span className="text-xs font-medium">Leaderboard</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default GameCard;
