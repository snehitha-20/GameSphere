import React, { useState, useEffect } from "react";
import PvPRoom from "./PvPRoom";
import { motion } from "motion/react";
import { useAuth } from "../../App";

interface TicTacToePvPProps {
  onGameOver: (score: number) => void;
}

const TicTacToePvP: React.FC<TicTacToePvPProps> = ({ onGameOver }) => {
  const { user } = useAuth();

  return (
    <PvPRoom gameId="ttt-pvp">
      {(socket, roomId, players) => {
        const [board, setBoard] = useState<(string | null)[]>(Array(9).fill(null));
        const [turn, setTurn] = useState(players[0].username);
        const [winner, setWinner] = useState<string | null>(null);

        const mySymbol = players[0].username === user?.username ? "X" : "O";

        useEffect(() => {
          socket.on("opponent-move", (move: any) => {
            setBoard(move.board);
            setTurn(move.nextTurn);
            setWinner(move.winner);
          });
          return () => socket.off("opponent-move");
        }, [socket]);

        const calculateWinner = (squares: (string | null)[]) => {
          const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
          for (let i = 0; i < lines.length; i++) {
            const [a, b, c] = lines[i];
            if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) return squares[a];
          }
          return null;
        };

        const handleClick = (i: number) => {
          if (turn !== user?.username || board[i] || winner) return;

          const newBoard = [...board];
          newBoard[i] = mySymbol;
          const win = calculateWinner(newBoard);
          const nextTurn = players.find(p => p.username !== user?.username).username;

          setBoard(newBoard);
          setTurn(nextTurn);
          setWinner(win);

          socket.emit("game-move", {
            roomId,
            move: { board: newBoard, nextTurn, winner: win }
          });

          if (win === mySymbol) onGameOver(100);
        };

        return (
          <div className="flex flex-col items-center">
            <div className="mb-8 text-center">
              <div className="flex items-center gap-8 mb-4">
                <div className={`flex flex-col items-center gap-1 ${turn === players[0].username ? "text-emerald-400" : "text-gray-500"}`}>
                  <span className="text-xs font-bold uppercase">Player 1 (X)</span>
                  <span className="font-bold">{players[0].username}</span>
                </div>
                <div className="text-xl font-black text-gray-700">VS</div>
                <div className={`flex flex-col items-center gap-1 ${turn === players[1].username ? "text-blue-400" : "text-gray-500"}`}>
                  <span className="text-xs font-bold uppercase">Player 2 (O)</span>
                  <span className="font-bold">{players[1].username}</span>
                </div>
              </div>
              <h2 className="text-2xl font-bold">
                {winner ? `${winner === mySymbol ? "You" : "Opponent"} Won! 🎉` : turn === user?.username ? "Your Turn" : "Waiting for Opponent..."}
              </h2>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {board.map((square, i) => (
                <button
                  key={i}
                  onClick={() => handleClick(i)}
                  className={`w-20 h-20 sm:w-24 sm:h-24 bg-black/40 border border-white/10 rounded-2xl text-3xl font-bold flex items-center justify-center transition-all ${
                    !square && turn === user?.username && !winner ? "hover:bg-white/5 hover:border-emerald-500/50" : ""
                  } ${square === "X" ? "text-emerald-400" : "text-blue-400"}`}
                >
                  {square && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }}>{square}</motion.span>}
                </button>
              ))}
            </div>
          </div>
        );
      }}
    </PvPRoom>
  );
};

export default TicTacToePvP;
