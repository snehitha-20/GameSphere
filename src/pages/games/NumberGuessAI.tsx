import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Target, ArrowUp, ArrowDown, Trophy } from "lucide-react";

interface NumberGuessAIProps {
  onGameOver: (score: number) => void;
}

const NumberGuessAI: React.FC<NumberGuessAIProps> = ({ onGameOver }) => {
  const [target, setTarget] = useState(0);
  const [guess, setGuess] = useState("");
  const [message, setMessage] = useState("Guess a number between 1 and 100");
  const [attempts, setAttempts] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [hint, setHint] = useState<"up" | "down" | null>(null);

  const startNewGame = () => {
    setTarget(Math.floor(Math.random() * 100) + 1);
    setGuess("");
    setMessage("Guess a number between 1 and 100");
    setAttempts(0);
    setGameOver(false);
    setHint(null);
  };

  useEffect(() => {
    startNewGame();
  }, []);

  const handleGuess = (e: React.FormEvent) => {
    e.preventDefault();
    const numGuess = parseInt(guess);
    if (isNaN(numGuess)) return;

    const newAttempts = attempts + 1;
    setAttempts(newAttempts);

    if (numGuess === target) {
      const score = Math.max(10, 100 - (newAttempts - 1) * 10);
      setMessage(`Correct! You found it in ${newAttempts} attempts.`);
      setGameOver(true);
      setHint(null);
      onGameOver(score);
    } else if (numGuess < target) {
      setMessage("Higher!");
      setHint("up");
    } else {
      setMessage("Lower!");
      setHint("down");
    }
    setGuess("");
  };

  return (
    <div className="flex flex-col items-center">
      <div className="mb-12 text-center">
        <div className="inline-flex p-4 bg-purple-500/10 rounded-3xl mb-6">
          <Target className="w-12 h-12 text-purple-500" />
        </div>
        <h2 className="text-3xl font-black mb-2">Number Guessing</h2>
        <p className="text-gray-400">AI has chosen a secret number.</p>
      </div>

      <div className="w-full max-w-sm bg-black/20 border border-white/5 rounded-3xl p-8 mb-8 text-center relative overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={message}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-xl font-bold mb-6"
          >
            {message}
          </motion.div>
        </AnimatePresence>

        <div className="flex justify-center gap-4 mb-8">
          <div className={`p-4 rounded-2xl border transition-all ${hint === "up" ? "bg-emerald-500/20 border-emerald-500" : "bg-white/5 border-white/10 opacity-20"}`}>
            <ArrowUp className="w-8 h-8 text-emerald-500" />
          </div>
          <div className={`p-4 rounded-2xl border transition-all ${hint === "down" ? "bg-red-500/20 border-red-500" : "bg-white/5 border-white/10 opacity-20"}`}>
            <ArrowDown className="w-8 h-8 text-red-500" />
          </div>
        </div>

        {!gameOver ? (
          <form onSubmit={handleGuess} className="flex gap-2">
            <input
              autoFocus
              type="number"
              value={guess}
              onChange={(e) => setGuess(e.target.value)}
              className="flex-1 bg-black/40 border border-white/10 rounded-xl py-4 px-6 text-center text-2xl font-bold focus:outline-none focus:border-purple-500 transition-all"
              placeholder="0-100"
            />
            <button
              type="submit"
              className="px-6 bg-purple-500 text-white font-bold rounded-xl hover:bg-purple-400 transition-all"
            >
              Guess
            </button>
          </form>
        ) : (
          <div className="text-center">
            <Trophy className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
            <button
              onClick={startNewGame}
              className="w-full py-4 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 transition-all"
            >
              Play Again
            </button>
          </div>
        )}
      </div>

      <div className="text-sm text-gray-500 font-medium">
        Attempts: <span className="text-white">{attempts}</span>
      </div>
    </div>
  );
};

export default NumberGuessAI;
