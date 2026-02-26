import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Timer, Zap, Trophy, RefreshCw, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Flag } from "lucide-react";

interface MazeRunnerArcadeProps {
  onGameOver: (score: number) => void;
}

const MAZE_SIZE = 15;
const MAZE = [
  [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
  [1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 0],
  [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0],
  [0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 0],
  [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0],
  [1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
  [0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
  [1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1],
  [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0],
  [0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0],
  [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  [0, 1, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
];

const MazeRunnerArcade: React.FC<MazeRunnerArcadeProps> = ({ onGameOver }) => {
  const [playerPos, setPlayerPos] = useState({ x: 0, y: 0 });
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameState, setGameState] = useState<"start" | "playing" | "over">("start");
  const [score, setScore] = useState(0);

  const startGame = () => {
    setPlayerPos({ x: 0, y: 0 });
    setTimeLeft(60);
    setGameState("playing");
    setScore(0);
  };

  const move = (dx: number, dy: number) => {
    if (gameState !== "playing") return;
    const newX = playerPos.x + dx;
    const newY = playerPos.y + dy;

    if (newX >= 0 && newX < MAZE_SIZE && newY >= 0 && newY < MAZE_SIZE && MAZE[newY][newX] === 0) {
      setPlayerPos({ x: newX, y: newY });
      if (newX === MAZE_SIZE - 1 && newY === MAZE_SIZE - 1) {
        handleGameOver(true);
      }
    }
  };

  useEffect(() => {
    if (gameState === "playing") {
      const timer = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            handleGameOver(false);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [gameState]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp") move(0, -1);
      else if (e.key === "ArrowDown") move(0, 1);
      else if (e.key === "ArrowLeft") move(-1, 0);
      else if (e.key === "ArrowRight") move(1, 0);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [playerPos, gameState]);

  const handleGameOver = (win: boolean) => {
    setGameState("over");
    const finalScore = win ? timeLeft * 10 : 0;
    setScore(finalScore);
    onGameOver(finalScore);
  };

  return (
    <div className="flex flex-col items-center">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-black mb-2">Maze Runner</h2>
        <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/10 mx-auto w-fit">
          <Timer className="w-4 h-4 text-emerald-400" />
          <span className="font-mono font-bold">{timeLeft}s</span>
        </div>
      </div>

      <div className="relative w-full max-w-[400px] aspect-square bg-black/40 border-2 border-white/10 rounded-2xl overflow-hidden p-2">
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
              <h3 className="text-2xl font-black mb-2">{score > 0 ? "Victory!" : "Game Over!"}</h3>
              <div className="text-xl font-mono text-emerald-400 mb-6 font-bold">Score: {score}</div>
              <button onClick={startGame} className="px-8 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-bold transition-all flex items-center gap-2">
                <RefreshCw className="w-4 h-4" />
                Try Again
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-15 grid-rows-15 w-full h-full gap-[1px]">
          {MAZE.map((row, y) => row.map((cell, x) => (
            <div
              key={`${x}-${y}`}
              className={`w-full h-full rounded-[2px] ${
                cell === 1 ? "bg-white/10" : "bg-transparent"
              } flex items-center justify-center relative`}
            >
              {playerPos.x === x && playerPos.y === y && (
                <motion.div layoutId="player" className="w-full h-full bg-emerald-500 rounded-sm shadow-lg shadow-emerald-500/50 z-10" />
              )}
              {x === MAZE_SIZE - 1 && y === MAZE_SIZE - 1 && (
                <Flag className="w-4 h-4 text-red-500" />
              )}
            </div>
          )))}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-2 md:hidden">
        <div />
        <button onClick={() => move(0, -1)} className="p-4 bg-white/5 rounded-xl"><ArrowUp className="w-6 h-6" /></button>
        <div />
        <button onClick={() => move(-1, 0)} className="p-4 bg-white/5 rounded-xl"><ArrowLeft className="w-6 h-6" /></button>
        <button onClick={() => move(0, 1)} className="p-4 bg-white/5 rounded-xl"><ArrowDown className="w-6 h-6" /></button>
        <button onClick={() => move(1, 0)} className="p-4 bg-white/5 rounded-xl"><ArrowRight className="w-6 h-6" /></button>
      </div>
    </div>
  );
};

export default MazeRunnerArcade;
