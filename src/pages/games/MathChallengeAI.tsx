import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Timer, Zap, CheckCircle2, XCircle, Trophy } from "lucide-react";

interface MathChallengeAIProps {
  onGameOver: (score: number) => void;
}

const MathChallengeAI: React.FC<MathChallengeAIProps> = ({ onGameOver }) => {
  const [gameState, setGameState] = useState<"start" | "playing" | "over">("start");
  const [problem, setProblem] = useState({ q: "", a: 0 });
  const [userInput, setUserInput] = useState("");
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);

  const generateProblem = () => {
    const ops = ["+", "-", "*"];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let n1, n2;
    if (op === "*") {
      n1 = Math.floor(Math.random() * 12) + 1;
      n2 = Math.floor(Math.random() * 12) + 1;
    } else {
      n1 = Math.floor(Math.random() * 50) + 1;
      n2 = Math.floor(Math.random() * 50) + 1;
    }
    
    let a;
    if (op === "+") a = n1 + n2;
    else if (op === "-") a = n1 - n2;
    else a = n1 * n2;

    setProblem({ q: `${n1} ${op} ${n2}`, a });
  };

  const startGame = () => {
    setGameState("playing");
    setScore(0);
    setTimeLeft(60);
    generateProblem();
  };

  useEffect(() => {
    if (gameState === "playing" && timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && gameState === "playing") {
      setGameState("over");
      onGameOver(score);
    }
  }, [gameState, timeLeft]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(userInput) === problem.a) {
      setScore((s) => s + 10);
      setFeedback("correct");
      generateProblem();
    } else {
      setFeedback("wrong");
    }
    setUserInput("");
    setTimeout(() => setFeedback(null), 500);
  };

  return (
    <div className="flex flex-col items-center">
      {gameState === "start" && (
        <div className="text-center">
          <Zap className="w-16 h-16 text-emerald-400 mx-auto mb-6" />
          <h2 className="text-3xl font-bold mb-4">Math Challenge</h2>
          <p className="text-gray-400 mb-8 max-w-sm">
            Solve as many problems as you can in 60 seconds. Each correct answer is 10 points.
          </p>
          <button
            onClick={startGame}
            className="px-12 py-4 bg-emerald-500 text-black font-bold rounded-2xl hover:bg-emerald-400 transition-all shadow-xl shadow-emerald-500/20"
          >
            Start Challenge
          </button>
        </div>
      )}

      {gameState === "playing" && (
        <div className="w-full max-w-md">
          <div className="flex justify-between items-center mb-12">
            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/10">
              <Timer className="w-4 h-4 text-emerald-400" />
              <span className="font-mono font-bold">{timeLeft}s</span>
            </div>
            <div className="text-2xl font-black text-emerald-400">Score: {score}</div>
          </div>

          <div className="text-center mb-12 relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={problem.q}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="text-6xl font-black tracking-tighter"
              >
                {problem.q} = ?
              </motion.div>
            </AnimatePresence>

            <AnimatePresence>
              {feedback && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.5 }}
                  className="absolute -top-8 left-1/2 -translate-x-1/2"
                >
                  {feedback === "correct" ? (
                    <CheckCircle2 className="w-8 h-8 text-emerald-500" />
                  ) : (
                    <XCircle className="w-8 h-8 text-red-500" />
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <form onSubmit={handleSubmit}>
            <input
              autoFocus
              type="number"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              className="w-full bg-black/40 border-2 border-white/10 rounded-2xl py-6 text-center text-4xl font-bold focus:outline-none focus:border-emerald-500 transition-all"
              placeholder="?"
            />
          </form>
        </div>
      )}

      {gameState === "over" && (
        <div className="text-center">
          <Trophy className="w-16 h-16 text-emerald-400 mx-auto mb-6" />
          <h2 className="text-4xl font-black mb-2">Time's Up!</h2>
          <p className="text-gray-400 mb-8">You scored {score} points.</p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={startGame}
              className="px-8 py-3 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 transition-all"
            >
              Try Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MathChallengeAI;
