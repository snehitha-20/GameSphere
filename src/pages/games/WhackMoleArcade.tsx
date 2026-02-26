import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Timer, Zap, Trophy, RefreshCw } from "lucide-react";

interface WhackMoleArcadeProps {
  onGameOver: (score: number) => void;
}

const WhackMoleArcade: React.FC<WhackMoleArcadeProps> = ({ onGameOver }) => {
  const [moles, setMoles] = useState<boolean[]>(Array(9).fill(false));
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [gameState, setGameState] = useState<"start" | "playing" | "over">("start");
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const moleTimerRef = useRef<NodeJS.Timeout | null>(null);

  const startGame = () => {
    setScore(0);
    setTimeLeft(30);
    setGameState("playing");
    setMoles(Array(9).fill(false));
  };

  const whack = (index: number) => {
    if (moles[index]) {
      setScore((s) => s + 10);
      const newMoles = [...moles];
      newMoles[index] = false;
      setMoles(newMoles);
    }
  };

  useEffect(() => {
    if (gameState === "playing") {
      timerRef.current = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            handleGameOver();
            return 0;
          }
          return t - 1;
        });
      }, 1000);

      const spawnMole = () => {
        const index = Math.floor(Math.random() * 9);
        setMoles((prev) => {
          const next = [...prev];
          next[index] = true;
          return next;
        });

        const duration = Math.random() * 1000 + 500;
        setTimeout(() => {
          setMoles((prev) => {
            const next = [...prev];
            next[index] = false;
            return next;
          });
        }, duration);

        moleTimerRef.current = setTimeout(spawnMole, Math.random() * 1000 + 500);
      };

      spawnMole();

      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
        if (moleTimerRef.current) clearTimeout(moleTimerRef.current);
      };
    }
  }, [gameState]);

  const handleGameOver = () => {
    setGameState("over");
    onGameOver(score);
  };

  return (
    <div className="flex flex-col items-center">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-black mb-2">Whack-a-Mole</h2>
        <div className="flex gap-8 justify-center">
          <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/10">
            <Timer className="w-4 h-4 text-emerald-400" />
            <span className="font-mono font-bold">{timeLeft}s</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/10">
            <Zap className="w-4 h-4 text-emerald-400" />
            <span className="font-mono font-bold">{score}</span>
          </div>
        </div>
      </div>

      <div className="relative w-full max-w-[400px] aspect-square bg-black/40 border-2 border-white/10 rounded-2xl overflow-hidden p-4">
        <AnimatePresence>
          {gameState === "start" && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm"
            >
              <Zap className="w-12 h-12 text-emerald-500 mb-4" />
              <button onClick={startGame} className="px-8 py-3 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 transition-all">
                Start Game
              </button>
            </motion.div>
          )}

          {gameState === "over" && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm"
            >
              <Trophy className="w-12 h-12 text-emerald-400 mb-4" />
              <h3 className="text-2xl font-black mb-2">Game Over!</h3>
              <div className="text-xl font-mono text-emerald-400 mb-6 font-bold">{score}</div>
              <button onClick={startGame} className="px-8 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-bold transition-all flex items-center gap-2">
                <RefreshCw className="w-4 h-4" />
                Try Again
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-3 gap-4 h-full">
          {moles.map((active, i) => (
            <div 
              key={i} 
              onClick={() => whack(i)}
              className="relative bg-emerald-900/20 border-2 border-white/5 rounded-full overflow-hidden cursor-pointer hover:bg-emerald-900/30 transition-all"
            >
              <AnimatePresence>
                {active && (
                  <motion.div
                    initial={{ y: 100 }}
                    animate={{ y: 0 }}
                    exit={{ y: 100 }}
                    className="absolute inset-x-0 bottom-0 top-4 bg-emerald-500 rounded-t-full flex items-center justify-center text-3xl"
                  >
                    🐹
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 text-gray-500 text-sm">
        Whack the moles as they pop up to score points!
      </div>
    </div>
  );
};

export default WhackMoleArcade;
