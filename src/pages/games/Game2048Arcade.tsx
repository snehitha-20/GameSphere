import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Zap, Trophy, RefreshCw, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";

interface Game2048ArcadeProps {
  onGameOver: (score: number) => void;
}

const Game2048Arcade: React.FC<Game2048ArcadeProps> = ({ onGameOver }) => {
  const [grid, setGrid] = useState<(number | null)[][]>(Array(4).fill(null).map(() => Array(4).fill(null)));
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);

  const initGame = () => {
    let newGrid = Array(4).fill(null).map(() => Array(4).fill(null));
    newGrid = addRandomTile(newGrid);
    newGrid = addRandomTile(newGrid);
    setGrid(newGrid);
    setScore(0);
    setGameOver(false);
  };

  const addRandomTile = (currentGrid: (number | null)[][]) => {
    const emptyTiles = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (currentGrid[r][c] === null) emptyTiles.push({ r, c });
      }
    }
    if (emptyTiles.length === 0) return currentGrid;
    const { r, c } = emptyTiles[Math.floor(Math.random() * emptyTiles.length)];
    const newGrid = currentGrid.map((row) => [...row]);
    newGrid[r][c] = Math.random() < 0.9 ? 2 : 4;
    return newGrid;
  };

  const move = (direction: "up" | "down" | "left" | "right") => {
    if (gameOver) return;
    let newGrid = grid.map((row) => [...row]);
    let moved = false;
    let newScore = score;

    const rotate = (g: (number | null)[][]) => {
      const rotated = Array(4).fill(null).map(() => Array(4).fill(null));
      for (let r = 0; r < 4; r++) {
        for (let c = 0; c < 4; c++) {
          rotated[c][3 - r] = g[r][c];
        }
      }
      return rotated;
    };

    const slideLeft = (g: (number | null)[][]) => {
      const result = g.map((row) => {
        let newRow = row.filter((val) => val !== null);
        for (let i = 0; i < newRow.length - 1; i++) {
          if (newRow[i] === newRow[i + 1]) {
            newRow[i]! *= 2;
            newScore += newRow[i]!;
            newRow.splice(i + 1, 1);
            moved = true;
          }
        }
        while (newRow.length < 4) newRow.push(null);
        if (JSON.stringify(row) !== JSON.stringify(newRow)) moved = true;
        return newRow;
      });
      return result;
    };

    if (direction === "left") newGrid = slideLeft(newGrid);
    else if (direction === "right") {
      newGrid = rotate(rotate(newGrid));
      newGrid = slideLeft(newGrid);
      newGrid = rotate(rotate(newGrid));
    } else if (direction === "up") {
      newGrid = rotate(rotate(rotate(newGrid)));
      newGrid = slideLeft(newGrid);
      newGrid = rotate(newGrid);
    } else if (direction === "down") {
      newGrid = rotate(newGrid);
      newGrid = slideLeft(newGrid);
      newGrid = rotate(rotate(rotate(newGrid)));
    }

    if (moved) {
      newGrid = addRandomTile(newGrid);
      setGrid(newGrid);
      setScore(newScore);
      if (isGameOver(newGrid)) {
        setGameOver(true);
        onGameOver(newScore);
      }
    }
  };

  const isGameOver = (g: (number | null)[][]) => {
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (g[r][c] === null) return false;
        if (r < 3 && g[r][c] === g[r + 1][c]) return false;
        if (c < 3 && g[r][c] === g[r][c + 1]) return false;
      }
    }
    return true;
  };

  useEffect(() => {
    initGame();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp") move("up");
      else if (e.key === "ArrowDown") move("down");
      else if (e.key === "ArrowLeft") move("left");
      else if (e.key === "ArrowRight") move("right");
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const getTileColor = (val: number | null) => {
    switch (val) {
      case 2: return "bg-white/10 text-white";
      case 4: return "bg-emerald-500/20 text-emerald-400";
      case 8: return "bg-emerald-500/40 text-emerald-300";
      case 16: return "bg-emerald-500/60 text-emerald-200";
      case 32: return "bg-emerald-500/80 text-emerald-100";
      case 64: return "bg-emerald-500 text-black";
      case 128: return "bg-blue-500 text-white shadow-lg shadow-blue-500/20";
      case 256: return "bg-purple-500 text-white shadow-lg shadow-purple-500/20";
      case 512: return "bg-pink-500 text-white shadow-lg shadow-pink-500/20";
      case 1024: return "bg-red-500 text-white shadow-lg shadow-red-500/20";
      case 2048: return "bg-yellow-500 text-black shadow-lg shadow-yellow-500/40";
      default: return "bg-white/5 text-transparent";
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-black mb-2">2048 Game</h2>
        <div className="text-xl font-mono text-emerald-400 font-bold">Score: {score}</div>
      </div>

      <div className="relative p-2 bg-black/40 border-2 border-white/10 rounded-2xl">
        <AnimatePresence>
          {gameOver && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm rounded-2xl"
            >
              <Trophy className="w-12 h-12 text-emerald-400 mb-4" />
              <h3 className="text-2xl font-black mb-2">Game Over!</h3>
              <div className="text-xl font-mono text-emerald-400 mb-6 font-bold">{score}</div>
              <button onClick={initGame} className="px-8 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-bold transition-all flex items-center gap-2">
                <RefreshCw className="w-4 h-4" />
                Try Again
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="grid grid-cols-4 gap-2">
          {grid.map((row, r) => row.map((val, c) => (
            <motion.div
              key={`${r}-${c}`}
              layout
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-xl flex items-center justify-center text-2xl font-black transition-all duration-300 ${getTileColor(val)}`}
            >
              {val}
            </motion.div>
          )))}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-2 md:hidden">
        <div />
        <button onClick={() => move("up")} className="p-4 bg-white/5 rounded-xl"><ArrowUp className="w-6 h-6" /></button>
        <div />
        <button onClick={() => move("left")} className="p-4 bg-white/5 rounded-xl"><ArrowLeft className="w-6 h-6" /></button>
        <button onClick={() => move("down")} className="p-4 bg-white/5 rounded-xl"><ArrowDown className="w-6 h-6" /></button>
        <button onClick={() => move("right")} className="p-4 bg-white/5 rounded-xl"><ArrowRight className="w-6 h-6" /></button>
      </div>

      <div className="mt-8 text-gray-500 text-sm">
        Use Arrow Keys to merge tiles and reach 2048!
      </div>
    </div>
  );
};

export default Game2048Arcade;
