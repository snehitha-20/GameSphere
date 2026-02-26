import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Type, Trophy, AlertCircle, RefreshCw } from "lucide-react";

interface WordGuessAIProps {
  onGameOver: (score: number) => void;
}

const WORDS = ["GAMESPHERE", "REACT", "TYPESCRIPT", "GAMING", "PLATFORM", "DEVELOPER", "INTERFACE", "SOFTWARE"];

const WordGuessAI: React.FC<WordGuessAIProps> = ({ onGameOver }) => {
  const [word, setWord] = useState("");
  const [guessed, setGuessed] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [gameState, setGameState] = useState<"playing" | "won" | "lost">("playing");
  const maxMistakes = 6;

  const initGame = () => {
    const randomWord = WORDS[Math.floor(Math.random() * WORDS.length)];
    setWord(randomWord);
    setGuessed([]);
    setMistakes(0);
    setGameState("playing");
  };

  useEffect(() => {
    initGame();
  }, []);

  const handleGuess = (char: string) => {
    if (guessed.includes(char) || gameState !== "playing") return;

    const newGuessed = [...guessed, char];
    setGuessed(newGuessed);

    if (!word.includes(char)) {
      const newMistakes = mistakes + 1;
      setMistakes(newMistakes);
      if (newMistakes >= maxMistakes) {
        setGameState("lost");
        onGameOver(10);
      }
    } else {
      const isWon = word.split("").every((c) => newGuessed.includes(c));
      if (isWon) {
        setGameState("won");
        onGameOver(100 - mistakes * 10);
      }
    }
  };

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  return (
    <div className="flex flex-col items-center">
      <div className="mb-12 text-center">
        <div className="inline-flex p-4 bg-emerald-500/10 rounded-3xl mb-4">
          <Type className="w-10 h-10 text-emerald-500" />
        </div>
        <h2 className="text-2xl font-black mb-2">Word Guess</h2>
        <p className="text-gray-400">AI has chosen a word. Can you guess it?</p>
      </div>

      <div className="w-full max-w-md bg-black/20 border border-white/5 rounded-3xl p-8 mb-8">
        <div className="flex justify-between items-center mb-8">
          <div className="text-xs font-bold uppercase tracking-widest text-gray-500">Mistakes</div>
          <div className="flex gap-1">
            {Array.from({ length: maxMistakes }).map((_, i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-full ${i < mistakes ? "bg-red-500" : "bg-white/10"}`}
              />
            ))}
          </div>
        </div>

        <div className="flex justify-center gap-2 mb-12">
          {word.split("").map((char, i) => (
            <div
              key={i}
              className={`w-10 h-12 border-b-4 flex items-center justify-center text-2xl font-black ${
                guessed.includes(char) || gameState === "lost"
                  ? "border-emerald-500 text-white"
                  : "border-white/10 text-transparent"
              }`}
            >
              {guessed.includes(char) || gameState === "lost" ? (gameState === "lost" && !guessed.includes(char) ? <span className="text-red-500">{char}</span> : char) : ""}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-2">
          {alphabet.map((char) => (
            <button
              key={char}
              onClick={() => handleGuess(char)}
              disabled={guessed.includes(char) || gameState !== "playing"}
              className={`p-2 rounded-lg text-sm font-bold transition-all ${
                guessed.includes(char)
                  ? word.includes(char)
                    ? "bg-emerald-500/20 text-emerald-500 border border-emerald-500/30"
                    : "bg-red-500/20 text-red-500 border border-red-500/30"
                  : "bg-white/5 text-gray-400 hover:bg-white/10 border border-white/5"
              } disabled:opacity-50`}
            >
              {char}
            </button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {gameState !== "playing" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h3 className={`text-3xl font-black mb-6 ${gameState === "won" ? "text-emerald-400" : "text-red-400"}`}>
              {gameState === "won" ? "VICTORY! 🎉" : "GAME OVER 💀"}
            </h3>
            <button
              onClick={initGame}
              className="flex items-center gap-2 px-8 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-bold transition-all mx-auto"
            >
              <RefreshCw className="w-4 h-4" />
              Play Again
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default WordGuessAI;
