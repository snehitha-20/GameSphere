import React, { useState, useEffect } from "react";
import PvPRoom from "./PvPRoom";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../../App";
import { Zap, Timer } from "lucide-react";

const MathBattlePvP: React.FC<{ onGameOver: (score: number) => void }> = ({ onGameOver }) => {
  const { user } = useAuth();

  return (
    <PvPRoom gameId="math-pvp">
      {(socket, roomId, players) => {
        const [problem, setProblem] = useState({ q: "8 + 5", a: 13 });
        const [turn, setTurn] = useState(players[0].username);
        const [scores, setScores] = useState<{ [key: string]: number }>({
          [players[0].username]: 0,
          [players[1].username]: 0,
        });
        const [userInput, setUserInput] = useState("");
        const [round, setRound] = useState(1);
        const maxRounds = 10;

        useEffect(() => {
          socket.on("opponent-move", (move: any) => {
            setProblem(move.problem);
            setTurn(move.nextTurn);
            setScores(move.scores);
            setRound(move.round);
          });
          return () => socket.off("opponent-move");
        }, [socket]);

        const generateProblem = () => {
          const n1 = Math.floor(Math.random() * 20) + 1;
          const n2 = Math.floor(Math.random() * 20) + 1;
          return { q: `${n1} + ${n2}`, a: n1 + n2 };
        };

        const handleSubmit = (e: React.FormEvent) => {
          e.preventDefault();
          if (turn !== user?.username || round > maxRounds) return;

          const isCorrect = parseInt(userInput) === problem.a;
          const newScores = { ...scores };
          if (isCorrect) newScores[user!.username] += 10;

          const nextTurn = players.find(p => p.username !== user?.username).username;
          const nextProblem = generateProblem();
          const nextRound = round + 1;

          setScores(newScores);
          setTurn(nextTurn);
          setProblem(nextProblem);
          setRound(nextRound);
          setUserInput("");

          socket.emit("game-move", {
            roomId,
            move: { problem: nextProblem, nextTurn, scores: newScores, round: nextRound }
          });

          if (nextRound > maxRounds) {
            onGameOver(newScores[user!.username]);
          }
        };

        if (round > maxRounds) {
          const myScore = scores[user!.username];
          const oppName = players.find(p => p.username !== user?.username).username;
          const oppScore = scores[oppName];

          return (
            <div className="text-center">
              <h2 className="text-4xl font-black mb-4">Battle Over!</h2>
              <div className="flex justify-center gap-12 mb-8">
                <div className="text-center">
                  <div className="text-gray-500 text-xs font-bold uppercase mb-1">You</div>
                  <div className="text-3xl font-bold text-emerald-400">{myScore}</div>
                </div>
                <div className="text-center">
                  <div className="text-gray-500 text-xs font-bold uppercase mb-1">{oppName}</div>
                  <div className="text-3xl font-bold text-blue-400">{oppScore}</div>
                </div>
              </div>
              <h3 className="text-2xl font-bold">
                {myScore > oppScore ? "🏆 VICTORY!" : myScore < oppScore ? "💀 DEFEAT!" : "🤝 DRAW!"}
              </h3>
            </div>
          );
        }

        return (
          <div className="w-full max-w-md mx-auto">
            <div className="flex justify-between items-center mb-12">
              <div className="px-4 py-2 bg-white/5 rounded-xl border border-white/10 text-xs font-bold">
                ROUND {round} / {maxRounds}
              </div>
              <div className="flex gap-4">
                <div className={`text-right ${turn === user?.username ? "text-emerald-400" : "text-gray-500"}`}>
                  <div className="text-[10px] font-bold uppercase">You</div>
                  <div className="text-xl font-black">{scores[user!.username]}</div>
                </div>
                <div className={`text-right border-l border-white/10 pl-4 ${turn !== user?.username ? "text-blue-400" : "text-gray-500"}`}>
                  <div className="text-[10px] font-bold uppercase">Opponent</div>
                  <div className="text-xl font-black">{scores[players.find(p => p.username !== user?.username).username]}</div>
                </div>
              </div>
            </div>

            <div className="text-center mb-12">
              <div className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-4">
                {turn === user?.username ? "Your Turn to Solve" : "Opponent's Turn"}
              </div>
              <div className="text-6xl font-black tracking-tighter">
                {problem.q} = ?
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <input
                autoFocus
                disabled={turn !== user?.username}
                type="number"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                className="w-full bg-black/40 border-2 border-white/10 rounded-2xl py-6 text-center text-4xl font-bold focus:outline-none focus:border-emerald-500 transition-all disabled:opacity-30"
                placeholder={turn === user?.username ? "Answer" : "..."}
              />
            </form>
          </div>
        );
      }}
    </PvPRoom>
  );
};

export default MathBattlePvP;
