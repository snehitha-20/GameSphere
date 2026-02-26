import React, { useState, useEffect } from "react";
import PvPRoom from "./PvPRoom";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../../App";
import { Trophy, Timer } from "lucide-react";

const QUESTIONS = [
  { q: "Which planet is known as the Red Planet?", a: ["Mars", "Venus", "Jupiter", "Saturn"], correct: 0 },
  { q: "What is the capital of France?", a: ["London", "Berlin", "Paris", "Madrid"], correct: 2 },
  { q: "Which is the largest ocean on Earth?", a: ["Atlantic", "Indian", "Arctic", "Pacific"], correct: 3 },
  { q: "Who painted the Mona Lisa?", a: ["Van Gogh", "Da Vinci", "Picasso", "Rembrandt"], correct: 1 },
  { q: "What is the square root of 144?", a: ["10", "11", "12", "14"], correct: 2 },
];

const QuizDuelPvP: React.FC<{ onGameOver: (score: number) => void }> = ({ onGameOver }) => {
  const { user } = useAuth();

  return (
    <PvPRoom gameId="quiz-pvp">
      {(socket, roomId, players) => {
        const [currentQ, setCurrentQ] = useState(0);
        const [scores, setScores] = useState<{ [key: string]: number }>({
          [players[0].username]: 0,
          [players[1].username]: 0,
        });
        const [answered, setAnswered] = useState(false);
        const [gameOver, setGameOver] = useState(false);

        useEffect(() => {
          socket.on("opponent-move", (move: any) => {
            if (move.type === "answer") {
              setScores(move.scores);
              if (move.nextQ >= QUESTIONS.length) {
                setGameOver(true);
              } else {
                setCurrentQ(move.nextQ);
                setAnswered(false);
              }
            }
          });
          return () => socket.off("opponent-move");
        }, [socket]);

        const handleAnswer = (index: number) => {
          if (answered || gameOver) return;

          const isCorrect = index === QUESTIONS[currentQ].correct;
          const newScores = { ...scores };
          if (isCorrect) newScores[user!.username] += 10;

          setAnswered(true);
          
          // In this simple version, both players must answer to proceed? 
          // No, let's make it turn-based for simplicity in this project.
          // Player 1 answers Q1, then Player 2 answers Q2... or both answer same?
          // Let's do: Player who answers first moves to next question for both.
          
          const nextQ = currentQ + 1;
          setScores(newScores);
          
          if (nextQ >= QUESTIONS.length) {
            setGameOver(true);
            onGameOver(newScores[user!.username]);
          } else {
            setCurrentQ(nextQ);
            setAnswered(false);
          }

          socket.emit("game-move", {
            roomId,
            move: { type: "answer", scores: newScores, nextQ }
          });
        };

        if (gameOver) {
          const myScore = scores[user!.username];
          const oppName = players.find(p => p.username !== user?.username).username;
          const oppScore = scores[oppName];

          return (
            <div className="text-center">
              <Trophy className="w-16 h-16 text-emerald-400 mx-auto mb-6" />
              <h2 className="text-4xl font-black mb-4">Duel Finished!</h2>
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
              <h3 className="text-2xl font-bold mb-8">
                {myScore > oppScore ? "🏆 YOU WON!" : myScore < oppScore ? "💀 YOU LOST!" : "🤝 IT'S A TIE!"}
              </h3>
            </div>
          );
        }

        return (
          <div className="w-full max-w-xl mx-auto">
            <div className="flex justify-between items-center mb-12">
              <div className="flex flex-col">
                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Question</span>
                <span className="text-xl font-black">{currentQ + 1} / {QUESTIONS.length}</span>
              </div>
              <div className="flex gap-6">
                <div className="text-right">
                  <div className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">You</div>
                  <div className="text-xl font-black">{scores[user!.username]}</div>
                </div>
                <div className="text-right border-l border-white/10 pl-6">
                  <div className="text-[10px] font-bold text-blue-500 uppercase tracking-widest">Opponent</div>
                  <div className="text-xl font-black">{scores[players.find(p => p.username !== user?.username).username]}</div>
                </div>
              </div>
            </div>

            <div className="mb-12">
              <h2 className="text-2xl font-bold text-center leading-relaxed">
                {QUESTIONS[currentQ].q}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {QUESTIONS[currentQ].a.map((ans, i) => (
                <button
                  key={i}
                  onClick={() => handleAnswer(i)}
                  disabled={answered}
                  className="p-4 bg-white/5 border border-white/10 rounded-2xl text-left hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all disabled:opacity-50"
                >
                  <span className="inline-block w-8 h-8 bg-black/40 rounded-lg text-center leading-8 text-xs font-bold mr-3 text-gray-500">
                    {String.fromCharCode(65 + i)}
                  </span>
                  {ans}
                </button>
              ))}
            </div>
          </div>
        );
      }}
    </PvPRoom>
  );
};

export default QuizDuelPvP;
