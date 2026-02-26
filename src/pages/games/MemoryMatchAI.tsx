import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Timer, Brain, CheckCircle2, XCircle, Trophy } from "lucide-react";

interface MemoryMatchAIProps {
  onGameOver: (score: number) => void;
}

const icons = ["🍎", "🍌", "🍒", "🍇", "🍉", "🍍", "🥝", "🥥"];

const MemoryMatchAI: React.FC<MemoryMatchAIProps> = ({ onGameOver }) => {
  const [cards, setCards] = useState<any[]>([]);
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameState, setGameState] = useState<"start" | "playing" | "over">("start");
  const [score, setScore] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const initGame = () => {
    const shuffled = [...icons, ...icons]
      .sort(() => Math.random() - 0.5)
      .map((icon, id) => ({ id, icon }));
    setCards(shuffled);
    setFlipped([]);
    setMatched([]);
    setTimeLeft(60);
    setGameState("playing");
    setScore(0);
  };

  useEffect(() => {
    if (gameState === "playing" && timeLeft > 0) {
      timerRef.current = setInterval(() => setTimeLeft((t) => t - 1), 1000);
      return () => clearInterval(timerRef.current!);
    } else if (timeLeft === 0 && gameState === "playing") {
      setGameState("over");
      onGameOver(score);
    }
  }, [gameState, timeLeft]);

  useEffect(() => {
    if (flipped.length === 2) {
      const [first, second] = flipped;
      if (cards[first].icon === cards[second].icon) {
        setMatched([...matched, first, second]);
        setScore((s) => s + 20);
        setFlipped([]);
      } else {
        const timer = setTimeout(() => setFlipped([]), 1000);
        return () => clearTimeout(timer);
      }
    }
  }, [flipped]);

  useEffect(() => {
    if (matched.length === cards.length && cards.length > 0) {
      setGameState("over");
      const finalScore = score + timeLeft * 10;
      setScore(finalScore);
      onGameOver(finalScore);
    }
  }, [matched]);

  const handleCardClick = (id: number) => {
    if (flipped.length < 2 && !flipped.includes(id) && !matched.includes(id)) {
      setFlipped([...flipped, id]);
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div className="mb-8 text-center">
        <div className="inline-flex p-4 bg-blue-500/10 rounded-3xl mb-4">
          <Brain className="w-10 h-10 text-blue-500" />
        </div>
        <h2 className="text-2xl font-black mb-2">Memory Match</h2>
        <p className="text-gray-400">Match all pairs before the AI timer runs out.</p>
      </div>

      {gameState === "start" && (
        <button
          onClick={initGame}
          className="px-12 py-4 bg-blue-500 text-white font-bold rounded-2xl hover:bg-blue-400 transition-all shadow-xl shadow-blue-500/20"
        >
          Start Game
        </button>
      )}

      {gameState === "playing" && (
        <div className="w-full max-w-md">
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/10">
              <Timer className="w-4 h-4 text-blue-400" />
              <span className="font-mono font-bold">{timeLeft}s</span>
            </div>
            <div className="text-xl font-black text-blue-400">Score: {score}</div>
          </div>

          <div className="grid grid-cols-4 gap-3">
            {cards.map((card, i) => (
              <motion.div
                key={i}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleCardClick(i)}
                className={`aspect-square rounded-2xl cursor-pointer flex items-center justify-center text-3xl transition-all duration-300 ${
                  flipped.includes(i) || matched.includes(i)
                    ? "bg-white/10 border-white/20 rotate-0"
                    : "bg-blue-500/20 border-blue-500/30 rotate-180"
                } border-2`}
              >
                {(flipped.includes(i) || matched.includes(i)) && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}>
                    {card.icon}
                  </motion.span>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {gameState === "over" && (
        <div className="text-center">
          <Trophy className="w-16 h-16 text-emerald-400 mx-auto mb-6" />
          <h2 className="text-4xl font-black mb-2">{matched.length === cards.length ? "Victory!" : "Time's Up!"}</h2>
          <p className="text-gray-400 mb-8">Final Score: {score}</p>
          <button
            onClick={initGame}
            className="px-8 py-3 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 transition-all"
          >
            Play Again
          </button>
        </div>
      )}
    </div>
  );
};

export default MemoryMatchAI;
