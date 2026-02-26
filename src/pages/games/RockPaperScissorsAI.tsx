import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";

interface RockPaperScissorsAIProps {
  onGameOver: (score: number) => void;
}

const choices = [
  { id: "rock", name: "Rock", icon: "✊" },
  { id: "paper", name: "Paper", icon: "✋" },
  { id: "scissors", name: "Scissors", icon: "✌️" },
];

const RockPaperScissorsAI: React.FC<RockPaperScissorsAIProps> = ({ onGameOver }) => {
  const [userChoice, setUserChoice] = useState<any>(null);
  const [aiChoice, setAiChoice] = useState<any>(null);
  const [result, setResult] = useState<string | null>(null);
  const [userWins, setUserWins] = useState(0);
  const [aiWins, setAiWins] = useState(0);
  const [history, setHistory] = useState<string[]>([]);
  const [matchOver, setMatchOver] = useState(false);

  const getAiChoice = () => {
    // Pattern-based AI: If user repeats a move, AI counters it
    if (history.length >= 2) {
      const last = history[history.length - 1];
      const prev = history[history.length - 2];
      if (last === prev) {
        if (last === "rock") return choices.find(c => c.id === "paper");
        if (last === "paper") return choices.find(c => c.id === "scissors");
        if (last === "scissors") return choices.find(c => c.id === "rock");
      }
    }
    return choices[Math.floor(Math.random() * choices.length)];
  };

  const handleChoice = (choice: any) => {
    if (matchOver) return;
    
    setUserChoice(choice);
    setHistory([...history, choice.id]);
    const randomChoice = getAiChoice();
    setAiChoice(randomChoice);

    let roundResult = "";
    if (choice.id === randomChoice!.id) {
      roundResult = "Draw";
    } else if (
      (choice.id === "rock" && randomChoice!.id === "scissors") ||
      (choice.id === "paper" && randomChoice!.id === "rock") ||
      (choice.id === "scissors" && randomChoice!.id === "paper")
    ) {
      roundResult = "Win";
      const newWins = userWins + 1;
      setUserWins(newWins);
      if (newWins === 3) {
        setMatchOver(true);
        onGameOver(100);
      }
    } else {
      roundResult = "Lose";
      const newAiWins = aiWins + 1;
      setAiWins(newAiWins);
      if (newAiWins === 3) {
        setMatchOver(true);
        onGameOver(20);
      }
    }
    setResult(roundResult);
  };

  const resetMatch = () => {
    setUserWins(0);
    setAiWins(0);
    setHistory([]);
    setMatchOver(false);
    reset();
  };

  const reset = () => {
    setUserChoice(null);
    setAiChoice(null);
    setResult(null);
  };

  return (
    <div className="flex flex-col items-center">
      <div className="mb-12 text-center">
        <div className="flex gap-4 justify-center mb-4">
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-bold uppercase text-gray-500">You</span>
            <div className="text-3xl font-black text-emerald-400">{userWins}</div>
          </div>
          <div className="text-2xl font-black text-gray-700 mt-4">/</div>
          <div className="flex flex-col items-center">
            <span className="text-[10px] font-bold uppercase text-gray-500">AI</span>
            <div className="text-3xl font-black text-blue-400">{aiWins}</div>
          </div>
        </div>
        <p className="text-gray-400">Best of 5 Rounds</p>
      </div>

      <div className="flex gap-8 mb-12">
        <div className="flex flex-col items-center gap-4">
          <span className="text-xs font-bold uppercase tracking-widest text-gray-500">You</span>
          <div className="w-32 h-32 bg-black/40 border border-white/10 rounded-3xl flex items-center justify-center text-5xl">
            {userChoice ? userChoice.icon : "❓"}
          </div>
        </div>
        <div className="flex flex-col items-center justify-center">
          <span className="text-xl font-black text-gray-700 italic">VS</span>
        </div>
        <div className="flex flex-col items-center gap-4">
          <span className="text-xs font-bold uppercase tracking-widest text-gray-500">AI</span>
          <div className="w-32 h-32 bg-black/40 border border-white/10 rounded-3xl flex items-center justify-center text-5xl">
            {aiChoice ? aiChoice.icon : "🤖"}
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {!result ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex gap-4"
          >
            {choices.map((choice) => (
              <button
                key={choice.id}
                onClick={() => handleChoice(choice)}
                className="flex flex-col items-center gap-2 p-4 bg-white/5 border border-white/10 rounded-2xl hover:border-emerald-500/50 hover:bg-emerald-500/10 transition-all group"
              >
                <span className="text-4xl group-hover:scale-110 transition-transform">{choice.icon}</span>
                <span className="text-xs font-bold uppercase tracking-wider text-gray-400 group-hover:text-emerald-400">
                  {choice.name}
                </span>
              </button>
            ))}
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center"
          >
            <h3 className={`text-4xl font-black mb-6 ${
              result === "Win" ? "text-emerald-400" : result === "Lose" ? "text-red-400" : "text-blue-400"
            }`}>
              {matchOver ? (userWins === 3 ? "MATCH VICTORY! 🎉" : "MATCH DEFEAT! 💀") : (result === "Win" ? "ROUND WIN!" : result === "Lose" ? "ROUND LOSS!" : "DRAW!")}
            </h3>
            <button
              onClick={matchOver ? resetMatch : reset}
              className="px-8 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-bold transition-all"
            >
              {matchOver ? "New Match" : "Next Round"}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default RockPaperScissorsAI;
