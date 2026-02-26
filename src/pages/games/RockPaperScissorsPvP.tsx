import React, { useState, useEffect } from "react";
import PvPRoom from "./PvPRoom";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../../App";

const choices = [
  { id: "rock", icon: "✊" },
  { id: "paper", icon: "✋" },
  { id: "scissors", icon: "✌️" },
];

const RockPaperScissorsPvP: React.FC<{ onGameOver: (score: number) => void }> = ({ onGameOver }) => {
  const { user } = useAuth();

  return (
    <PvPRoom gameId="rps-pvp">
      {(socket, roomId, players) => {
        const [myChoice, setMyChoice] = useState<any>(null);
        const [oppChoice, setOppChoice] = useState<any>(null);
        const [result, setResult] = useState<string | null>(null);
        const [scores, setScores] = useState<{ [key: string]: number }>({
          [players[0].username]: 0,
          [players[1].username]: 0,
        });

        useEffect(() => {
          socket.on("opponent-move", (move: any) => {
            if (move.type === "choice") {
              // We only reveal when both have chosen
              if (myChoice) {
                revealResult(myChoice, move.choice);
              } else {
                setOppChoice(move.choice);
              }
            } else if (move.type === "reset") {
              setMyChoice(null);
              setOppChoice(null);
              setResult(null);
            }
          });
          return () => socket.off("opponent-move");
        }, [socket, myChoice]);

        const revealResult = (mine: any, theirs: any) => {
          setOppChoice(theirs);
          let res = "";
          if (mine.id === theirs.id) res = "Draw";
          else if (
            (mine.id === "rock" && theirs.id === "scissors") ||
            (mine.id === "paper" && theirs.id === "rock") ||
            (mine.id === "scissors" && theirs.id === "paper")
          ) {
            res = "Win";
            const newScores = { ...scores };
            newScores[user!.username] += 10;
            setScores(newScores);
            onGameOver(newScores[user!.username]);
          } else {
            res = "Lose";
            const newScores = { ...scores };
            const oppName = players.find(p => p.username !== user?.username).username;
            newScores[oppName] += 10;
            setScores(newScores);
          }
          setResult(res);
        };

        const handleChoice = (choice: any) => {
          if (myChoice) return;
          setMyChoice(choice);
          socket.emit("game-move", { roomId, move: { type: "choice", choice } });
          if (oppChoice) {
            revealResult(choice, oppChoice);
          }
        };

        const handleReset = () => {
          setMyChoice(null);
          setOppChoice(null);
          setResult(null);
          socket.emit("game-move", { roomId, move: { type: "reset" } });
        };

        return (
          <div className="flex flex-col items-center">
            <div className="mb-8 flex gap-12">
              {players.map(p => (
                <div key={p.username} className="text-center">
                  <div className={`text-[10px] font-bold uppercase mb-1 ${p.username === user?.username ? "text-emerald-500" : "text-blue-500"}`}>
                    {p.username === user?.username ? "You" : "Opponent"}
                  </div>
                  <div className="text-3xl font-black">{scores[p.username]}</div>
                </div>
              ))}
            </div>

            <div className="flex gap-8 mb-12">
              <div className="flex flex-col items-center gap-4">
                <div className="w-32 h-32 bg-black/40 border border-white/10 rounded-3xl flex items-center justify-center text-5xl">
                  {myChoice ? myChoice.icon : "❓"}
                </div>
              </div>
              <div className="flex flex-col items-center justify-center">
                <span className="text-xl font-black text-gray-700 italic">VS</span>
              </div>
              <div className="flex flex-col items-center gap-4">
                <div className="w-32 h-32 bg-black/40 border border-white/10 rounded-3xl flex items-center justify-center text-5xl">
                  {result ? oppChoice.icon : (oppChoice ? "✅" : "❓")}
                </div>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {!result ? (
                <div className="flex gap-4">
                  {choices.map((choice) => (
                    <button
                      key={choice.id}
                      onClick={() => handleChoice(choice)}
                      disabled={!!myChoice}
                      className={`flex flex-col items-center gap-2 p-4 bg-white/5 border border-white/10 rounded-2xl hover:border-emerald-500/50 hover:bg-emerald-500/10 transition-all group ${myChoice?.id === choice.id ? "border-emerald-500 bg-emerald-500/10" : ""}`}
                    >
                      <span className="text-4xl">{choice.icon}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center">
                  <h3 className={`text-4xl font-black mb-6 ${result === "Win" ? "text-emerald-400" : result === "Lose" ? "text-red-400" : "text-blue-400"}`}>
                    {result === "Win" ? "YOU WIN!" : result === "Lose" ? "YOU LOSE!" : "DRAW!"}
                  </h3>
                  <button onClick={handleReset} className="px-8 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-bold transition-all">
                    Next Round
                  </button>
                </div>
              )}
            </AnimatePresence>
          </div>
        );
      }}
    </PvPRoom>
  );
};

export default RockPaperScissorsPvP;
