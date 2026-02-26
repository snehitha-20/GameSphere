import React, { useState, useEffect } from "react";
import PvPRoom from "./PvPRoom";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../../App";
import { Type, Timer, AlertCircle } from "lucide-react";

const WordChainPvP: React.FC<{ onGameOver: (score: number) => void }> = ({ onGameOver }) => {
  const { user } = useAuth();

  return (
    <PvPRoom gameId="word-chain">
      {(socket, roomId, players) => {
        const [words, setWords] = useState<string[]>([]);
        const [turn, setTurn] = useState(players[0].username);
        const [input, setInput] = useState("");
        const [timeLeft, setTimeLeft] = useState(15);
        const [gameOver, setGameOver] = useState(false);
        const [error, setError] = useState("");

        useEffect(() => {
          socket.on("opponent-move", (move: any) => {
            if (move.type === "word") {
              setWords(move.words);
              setTurn(move.nextTurn);
              setTimeLeft(15);
              setError("");
            } else if (move.type === "timeout") {
              setGameOver(true);
              setTurn(move.winner);
            }
          });
          return () => socket.off("opponent-move");
        }, [socket]);

        useEffect(() => {
          if (gameOver) return;
          const timer = setInterval(() => {
            setTimeLeft((t) => {
              if (t <= 1) {
                if (turn === user?.username) {
                  const winner = players.find(p => p.username !== user?.username).username;
                  setGameOver(true);
                  socket.emit("game-move", { roomId, move: { type: "timeout", winner } });
                }
                return 0;
              }
              return t - 1;
            });
          }, 1000);
          return () => clearInterval(timer);
        }, [turn, gameOver]);

        const handleSubmit = (e: React.FormEvent) => {
          e.preventDefault();
          if (turn !== user?.username || gameOver) return;

          const word = input.trim().toUpperCase();
          if (word.length < 2) {
            setError("Word too short!");
            return;
          }

          if (words.includes(word)) {
            setError("Word already used!");
            return;
          }

          if (words.length > 0) {
            const lastWord = words[words.length - 1];
            const lastChar = lastWord[lastWord.length - 1];
            if (word[0] !== lastChar) {
              setError(`Word must start with '${lastChar}'!`);
              return;
            }
          }

          const newWords = [...words, word];
          const nextTurn = players.find(p => p.username !== user?.username).username;
          
          setWords(newWords);
          setTurn(nextTurn);
          setInput("");
          setTimeLeft(15);
          setError("");
          
          socket.emit("game-move", { roomId, move: { type: "word", words: newWords, nextTurn } });
          onGameOver(newWords.length * 10);
        };

        if (gameOver) {
          return (
            <div className="text-center">
              <h2 className="text-4xl font-black mb-4">Game Over!</h2>
              <p className="text-xl text-gray-400 mb-8">
                {turn === user?.username ? "You Won! 🎉" : "Opponent Won! 💀"}
              </p>
              <div className="text-sm text-gray-500 mb-8">Total words: {words.length}</div>
              <button onClick={() => window.location.reload()} className="px-8 py-3 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 transition-all">
                New Game
              </button>
            </div>
          );
        }

        return (
          <div className="w-full max-w-md mx-auto">
            <div className="flex justify-between items-center mb-12">
              <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/10">
                <Timer className={`w-4 h-4 ${timeLeft < 5 ? "text-red-500 animate-pulse" : "text-emerald-400"}`} />
                <span className={`font-mono font-bold ${timeLeft < 5 ? "text-red-500" : "text-white"}`}>{timeLeft}s</span>
              </div>
              <div className="text-sm font-bold uppercase tracking-widest text-gray-500">
                {turn === user?.username ? "Your Turn" : "Opponent's Turn"}
              </div>
            </div>

            <div className="bg-black/20 border border-white/5 rounded-3xl p-6 mb-8 min-h-[200px] flex flex-wrap gap-2 items-start content-start">
              {words.length === 0 ? (
                <div className="w-full h-full flex items-center justify-center text-gray-600 italic">
                  Start with any word...
                </div>
              ) : (
                words.map((w, i) => (
                  <span key={i} className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-sm font-bold">
                    {w}
                  </span>
                ))
              )}
            </div>

            <form onSubmit={handleSubmit} className="relative">
              <input
                autoFocus
                disabled={turn !== user?.username}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="w-full bg-black/40 border-2 border-white/10 rounded-2xl py-4 px-6 text-xl font-bold focus:outline-none focus:border-emerald-500 transition-all disabled:opacity-30"
                placeholder={turn === user?.username ? "Type a word..." : "Waiting..."}
              />
              {error && (
                <div className="absolute -bottom-8 left-0 text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {error}
                </div>
              )}
            </form>
          </div>
        );
      }}
    </PvPRoom>
  );
};

export default WordChainPvP;
