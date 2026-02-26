import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Timer, Zap, Trophy, RefreshCw, CheckCircle2 } from "lucide-react";

interface SudokuArcadeProps {
  onGameOver: (score: number) => void;
}

const INITIAL_BOARD = [
  [5, 3, 0, 0, 7, 0, 0, 0, 0],
  [6, 0, 0, 1, 9, 5, 0, 0, 0],
  [0, 9, 8, 0, 0, 0, 0, 6, 0],
  [8, 0, 0, 0, 6, 0, 0, 0, 3],
  [4, 0, 0, 8, 0, 3, 0, 0, 1],
  [7, 0, 0, 0, 2, 0, 0, 0, 6],
  [0, 6, 0, 0, 0, 0, 2, 8, 0],
  [0, 0, 0, 4, 1, 9, 0, 0, 5],
  [0, 0, 0, 0, 8, 0, 0, 7, 9],
];

const SudokuArcade: React.FC<SudokuArcadeProps> = ({ onGameOver }) => {
  const [board, setBoard] = useState<number[][]>(INITIAL_BOARD.map(row => [...row]));
  const [selected, setSelected] = useState<{ r: number, c: number } | null>(null);
  const [timeLeft, setTimeLeft] = useState(300);
  const [gameState, setGameState] = useState<"start" | "playing" | "over">("start");
  const [score, setScore] = useState(0);

  const startGame = () => {
    setBoard(INITIAL_BOARD.map(row => [...row]));
    setTimeLeft(300);
    setGameState("playing");
    setScore(0);
  };

  const handleCellClick = (r: number, c: number) => {
    if (INITIAL_BOARD[r][c] !== 0) return;
    setSelected({ r, c });
  };

  const handleNumberInput = (num: number) => {
    if (!selected || gameState !== "playing") return;
    const newBoard = board.map(row => [...row]);
    newBoard[selected.r][selected.c] = num;
    setBoard(newBoard);
    
    if (isBoardFull(newBoard)) {
      if (isValidSudoku(newBoard)) {
        handleGameOver(true);
      }
    }
  };

  const isBoardFull = (b: number[][]) => b.every(row => row.every(cell => cell !== 0));

  const isValidSudoku = (b: number[][]) => {
    // Check rows, columns, and 3x3 grids
    for (let i = 0; i < 9; i++) {
      const row = new Set();
      const col = new Set();
      const grid = new Set();
      for (let j = 0; j < 9; j++) {
        if (row.has(b[i][j])) return false;
        row.add(b[i][j]);
        if (col.has(b[j][i])) return false;
        col.add(b[j][i]);
        
        const r = 3 * Math.floor(i / 3) + Math.floor(j / 3);
        const c = 3 * (i % 3) + (j % 3);
        if (grid.has(b[r][c])) return false;
        grid.add(b[r][c]);
      }
    }
    return true;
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

  const handleGameOver = (win: boolean) => {
    setGameState("over");
    const finalScore = win ? timeLeft * 10 : 0;
    setScore(finalScore);
    onGameOver(finalScore);
  };

  return (
    <div className="flex flex-col items-center">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-black mb-2">Sudoku</h2>
        <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/10 mx-auto w-fit">
          <Timer className="w-4 h-4 text-emerald-400" />
          <span className="font-mono font-bold">{Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</span>
        </div>
      </div>

      <div className="relative w-full max-w-[400px] aspect-square bg-black/40 border-2 border-white/10 rounded-2xl overflow-hidden p-1">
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

        <div className="grid grid-cols-9 grid-rows-9 w-full h-full gap-[1px] bg-white/10">
          {board.map((row, r) => row.map((cell, c) => (
            <div
              key={`${r}-${c}`}
              onClick={() => handleCellClick(r, c)}
              className={`w-full h-full flex items-center justify-center text-sm sm:text-lg font-bold cursor-pointer transition-all ${
                INITIAL_BOARD[r][c] !== 0 ? "bg-white/10 text-gray-400" : 
                selected?.r === r && selected?.c === c ? "bg-emerald-500 text-black" : 
                "bg-black/40 text-white hover:bg-white/5"
              } ${
                (r + 1) % 3 === 0 && r < 8 ? "border-b-2 border-white/20" : ""
              } ${
                (c + 1) % 3 === 0 && c < 8 ? "border-r-2 border-white/20" : ""
              }`}
            >
              {cell !== 0 ? cell : ""}
            </div>
          )))}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-5 sm:grid-cols-9 gap-2">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <button
            key={num}
            onClick={() => handleNumberInput(num)}
            className="w-10 h-10 bg-white/5 border border-white/10 rounded-lg flex items-center justify-center font-bold hover:bg-emerald-500 hover:text-black transition-all"
          >
            {num}
          </button>
        ))}
      </div>

      <div className="mt-8 text-gray-500 text-sm">
        Complete the Sudoku puzzle before time runs out!
      </div>
    </div>
  );
};

export default SudokuArcade;
