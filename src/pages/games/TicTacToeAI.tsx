import React, { useState, useEffect } from "react";
import { motion } from "motion/react";

interface TicTacToeAIProps {
  onGameOver: (score: number) => void;
}

const TicTacToeAI: React.FC<TicTacToeAIProps> = ({ onGameOver }) => {
  const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [winner, setWinner] = useState<string | null>(null);
  const [isDraw, setIsDraw] = useState(false);
  const [difficulty, setDifficulty] = useState<"Easy" | "Medium">("Easy");

  const calculateWinner = (squares: (string | null)[]) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6],
    ];
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }
    return null;
  };

  const handleClick = (i: number) => {
    if (winner || board[i] || !isXNext) return;
    const newBoard = [...board];
    newBoard[i] = "X";
    setBoard(newBoard);
    setIsXNext(false);
  };

  const getBestMove = (squares: (string | null)[]) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8],
      [0, 3, 6], [1, 4, 7], [2, 5, 8],
      [0, 4, 8], [2, 4, 6],
    ];
    for (let [a, b, c] of lines) {
      if (squares[a] === "O" && squares[b] === "O" && !squares[c]) return c;
      if (squares[a] === "O" && squares[c] === "O" && !squares[b]) return b;
      if (squares[b] === "O" && squares[c] === "O" && !squares[a]) return a;
    }
    for (let [a, b, c] of lines) {
      if (squares[a] === "X" && squares[b] === "X" && !squares[c]) return c;
      if (squares[a] === "X" && squares[c] === "X" && !squares[b]) return b;
      if (squares[b] === "X" && squares[c] === "X" && !squares[a]) return a;
    }
    const availableMoves = squares.map((val, idx) => (val === null ? idx : null)).filter((val) => val !== null) as number[];
    return availableMoves[Math.floor(Math.random() * availableMoves.length)];
  };

  useEffect(() => {
    const win = calculateWinner(board);
    if (win) {
      setWinner(win);
      if (win === "X") onGameOver(difficulty === "Medium" ? 150 : 100);
      return;
    }
    if (!board.includes(null)) {
      setIsDraw(true);
      onGameOver(50);
      return;
    }

    if (!isXNext && !winner) {
      const timer = setTimeout(() => {
        let move;
        if (difficulty === "Easy") {
          const availableMoves = board.map((val, idx) => (val === null ? idx : null)).filter((val) => val !== null) as number[];
          move = availableMoves[Math.floor(Math.random() * availableMoves.length)];
        } else {
          move = getBestMove(board);
        }
        if (move !== undefined) {
          const newBoard = [...board];
          newBoard[move] = "O";
          setBoard(newBoard);
          setIsXNext(true);
        }
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [board, isXNext, winner]);

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
    setIsDraw(false);
  };

  return (
    <div className="flex flex-col items-center">
      <div className="mb-8 text-center">
        <div className="flex gap-2 justify-center mb-6">
          {["Easy", "Medium"].map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d as any)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                difficulty === d ? "bg-emerald-500 text-black" : "bg-white/5 text-gray-400 hover:bg-white/10"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
        <h2 className="text-2xl font-bold mb-2">
          {winner ? (winner === "X" ? "You Won! 🎉" : "AI Won! 🤖") : isDraw ? "It's a Draw! 🤝" : isXNext ? "Your Turn (X)" : "AI is thinking..."}
        </h2>
        <p className="text-gray-400 text-sm">Win to get {difficulty === "Medium" ? 150 : 100} points, Draw for 50.</p>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-8">
        {board.map((square, i) => (
          <button
            key={i}
            onClick={() => handleClick(i)}
            className={`w-20 h-20 sm:w-24 sm:h-24 bg-black/40 border border-white/10 rounded-2xl text-3xl font-bold flex items-center justify-center transition-all ${
              !square && isXNext && !winner ? "hover:bg-white/5 hover:border-emerald-500/50" : ""
            } ${square === "X" ? "text-emerald-400" : "text-blue-400"}`}
          >
            {square && (
              <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}>
                {square}
              </motion.span>
            )}
          </button>
        ))}
      </div>

      {(winner || isDraw) && (
        <button
          onClick={resetGame}
          className="px-8 py-3 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 transition-all"
        >
          Play Again
        </button>
      )}
    </div>
  );
};

export default TicTacToeAI;
