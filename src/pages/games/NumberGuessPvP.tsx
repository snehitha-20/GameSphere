import React, { useState, useEffect } from "react";
import PvPRoom from "./PvPRoom";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../../App";
import { Target, ArrowUp, ArrowDown, Lock } from "lucide-react";

const NumberGuessPvP: React.FC<{ onGameOver: (score: number) => void }> = ({ onGameOver }) => {
  const { user } = useAuth();

  return (
    <PvPRoom gameId="num-pvp">
      {(socket, roomId, players) => {
        const [target, setTarget] = useState<number | null>(null);
        const [guess, setGuess] = useState("");
        const [message, setMessage] = useState("");
        const [hint, setHint] = useState<"up" | "down" | null>(null);
        const [gameOver, setGameOver] = useState(false);

        const isSetter = players[0].username === user?.username;
        const guesser = players[1].username;

        useEffect(() => {
          socket.on("opponent-move", (move: any) => {
            if (move.type === "set") {
              setTarget(move.target);
              setMessage(`${players[0].username} has set a number! Guess it.`);
            } else if (move.type === "guess") {
              if (move.guess === target) {
                setGameOver(true);
                setMessage(`${guesser} guessed it! The number was ${target}.`);
              } else if (move.guess < target!) {
                setHint("up");
                setMessage("Higher!");
              } else {
                setHint("down");
                setMessage("Lower!");
              }
            }
          });
          return () => socket.off("opponent-move");
        }, [socket, target]);

        const handleSet = (e: React.FormEvent) => {
          e.preventDefault();
          const val = parseInt(guess);
          if (isNaN(val)) return;
          setTarget(val);
          socket.emit("game-move", { roomId, move: { type: "set", target: val } });
          setMessage(`Waiting for ${guesser} to guess...`);
          setGuess("");
        };

        const handleGuess = (e: React.FormEvent) => {
          e.preventDefault();
          const val = parseInt(guess);
          if (isNaN(val)) return;
          
          socket.emit("game-move", { roomId, move: { type: "guess", guess: val } });
          if (val === target) {
            setGameOver(true);
            setMessage("Correct! You found it.");
            onGameOver(100);
          } else if (val < target!) {
            setHint("up");
            setMessage("Higher!");
          } else {
            setHint("down");
            setMessage("Lower!");
          }
          setGuess("");
        };

        if (isSetter && target === null) {
          return (
            <div className="text-center">
              <Lock className="w-16 h-16 text-blue-500 mx-auto mb-6" />
              <h2 className="text-2xl font-bold mb-4">Set the Secret Number</h2>
              <form onSubmit={handleSet} className="flex gap-2 max-w-xs mx-auto">
                <input
                  autoFocus
                  type="number"
                  value={guess}
                  onChange={(e) => setGuess(e.target.value)}
                  className="flex-1 bg-black/40 border border-white/10 rounded-xl py-4 px-6 text-center text-2xl font-bold focus:outline-none focus:border-blue-500 transition-all"
                  placeholder="1-100"
                />
                <button className="px-6 bg-blue-500 text-white font-bold rounded-xl hover:bg-blue-400 transition-all">Set</button>
              </form>
            </div>
          );
        }

        if (!isSetter && target === null) {
          return (
            <div className="text-center">
              <div className="animate-pulse">
                <Lock className="w-16 h-16 text-gray-700 mx-auto mb-6" />
                <h2 className="text-2xl font-bold text-gray-500">Waiting for {players[0].username} to set a number...</h2>
              </div>
            </div>
          );
        }

        return (
          <div className="flex flex-col items-center">
            <h2 className="text-xl font-bold mb-8">{message || "Game Started"}</h2>
            
            <div className="flex justify-center gap-4 mb-8">
              <div className={`p-4 rounded-2xl border transition-all ${hint === "up" ? "bg-emerald-500/20 border-emerald-500" : "bg-white/5 border-white/10 opacity-20"}`}>
                <ArrowUp className="w-8 h-8 text-emerald-500" />
              </div>
              <div className={`p-4 rounded-2xl border transition-all ${hint === "down" ? "bg-red-500/20 border-red-500" : "bg-white/5 border-white/10 opacity-20"}`}>
                <ArrowDown className="w-8 h-8 text-red-500" />
              </div>
            </div>

            {!isSetter && !gameOver && (
              <form onSubmit={handleGuess} className="flex gap-2 max-w-xs mx-auto">
                <input
                  autoFocus
                  type="number"
                  value={guess}
                  onChange={(e) => setGuess(e.target.value)}
                  className="flex-1 bg-black/40 border border-white/10 rounded-xl py-4 px-6 text-center text-2xl font-bold focus:outline-none focus:border-emerald-500 transition-all"
                  placeholder="Guess"
                />
                <button className="px-6 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 transition-all">Go</button>
              </form>
            )}

            {isSetter && !gameOver && (
              <div className="p-6 bg-white/5 border border-white/10 rounded-2xl text-center">
                <div className="text-xs font-bold uppercase text-gray-500 mb-1">Secret Number</div>
                <div className="text-4xl font-black text-blue-500">{target}</div>
              </div>
            )}
          </div>
        );
      }}
    </PvPRoom>
  );
};

export default NumberGuessPvP;
