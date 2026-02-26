import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { GAMES } from "../constants";
import { useAuth } from "../App";
import { api } from "../services/api";
import { ArrowLeft, Trophy, Info, Users, Cpu } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Game Components
import TicTacToeAI from "./games/TicTacToeAI";
import RockPaperScissorsAI from "./games/RockPaperScissorsAI";
import MathChallengeAI from "./games/MathChallengeAI";
import TicTacToePvP from "./games/TicTacToePvP";
import QuizDuelPvP from "./games/QuizDuelPvP";
import MathBattlePvP from "./games/MathBattlePvP";
import NumberGuessAI from "./games/NumberGuessAI";
import ReactionRobot from "./games/ReactionRobot";
import MemoryMatchAI from "./games/MemoryMatchAI";
import WordGuessAI from "./games/WordGuessAI";
import RockPaperScissorsPvP from "./games/RockPaperScissorsPvP";
import NumberGuessPvP from "./games/NumberGuessPvP";
import WordChainPvP from "./games/WordChainPvP";
import SnakeArcade from "./games/SnakeArcade";
import FlappyArcade from "./games/FlappyArcade";
import Game2048Arcade from "./games/Game2048Arcade";
import BrickBreakerArcade from "./games/BrickBreakerArcade";
import WhackMoleArcade from "./games/WhackMoleArcade";
import MazeRunnerArcade from "./games/MazeRunnerArcade";
import SudokuArcade from "./games/SudokuArcade";

const GamePlay: React.FC = () => {
  const { gameId } = useParams<{ gameId: string }>();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [showLeaderboard, setShowLeaderboard] = useState(false);

  const game = GAMES.find((g) => g.id === gameId);

  useEffect(() => {
    if (gameId) {
      api.getLeaderboard(gameId).then(setLeaderboard);
    }
  }, [gameId]);

  if (!game) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Game Not Found</h1>
          <button onClick={() => navigate("/games")} className="text-emerald-400 hover:underline">
            Back to Library
          </button>
        </div>
      </div>
    );
  }

  const handleGameOver = async (score: number) => {
    if (token && gameId) {
      await api.saveScore(token, gameId, score);
      // Refresh leaderboard
      const newLeaderboard = await api.getLeaderboard(gameId);
      setLeaderboard(newLeaderboard);
    }
  };

  const renderGame = () => {
    switch (gameId) {
      case "ttt-ai": return <TicTacToeAI onGameOver={handleGameOver} />;
      case "rps-ai": return <RockPaperScissorsAI onGameOver={handleGameOver} />;
      case "math-ai": return <MathChallengeAI onGameOver={handleGameOver} />;
      case "number-guess-ai": return <NumberGuessAI onGameOver={handleGameOver} />;
      case "reaction-robot": return <ReactionRobot onGameOver={handleGameOver} />;
      case "memory-match-ai": return <MemoryMatchAI onGameOver={handleGameOver} />;
      case "word-guess-ai": return <WordGuessAI onGameOver={handleGameOver} />;
      case "ttt-pvp": return <TicTacToePvP onGameOver={handleGameOver} />;
      case "rps-pvp": return <RockPaperScissorsPvP onGameOver={handleGameOver} />;
      case "quiz-pvp": return <QuizDuelPvP onGameOver={handleGameOver} />;
      case "math-pvp": return <MathBattlePvP onGameOver={handleGameOver} />;
      case "number-guess-pvp": return <NumberGuessPvP onGameOver={handleGameOver} />;
      case "word-chain-pvp": return <WordChainPvP onGameOver={handleGameOver} />;
      case "snake-arcade": return <SnakeArcade onGameOver={handleGameOver} />;
      case "flappy-arcade": return <FlappyArcade onGameOver={handleGameOver} />;
      case "2048-arcade": return <Game2048Arcade onGameOver={handleGameOver} />;
      case "brick-breaker-arcade": return <BrickBreakerArcade onGameOver={handleGameOver} />;
      case "whack-mole-arcade": return <WhackMoleArcade onGameOver={handleGameOver} />;
      case "maze-runner-arcade": return <MazeRunnerArcade onGameOver={handleGameOver} />;
      case "sudoku-arcade": return <SudokuArcade onGameOver={handleGameOver} />;
      default: return <div>Game coming soon...</div>;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Main Game Area */}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => navigate("/games")}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Library
            </button>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10 text-xs font-bold uppercase tracking-wider">
                {game.type === "AI" ? <Cpu className="w-3 h-3 text-emerald-400" /> : <Users className="w-3 h-3 text-blue-400" />}
                {game.type}
              </div>
              <button
                onClick={() => setShowLeaderboard(!showLeaderboard)}
                className="p-2 bg-white/5 hover:bg-white/10 rounded-full transition-all"
                title="Leaderboard"
              >
                <Trophy className={`w-5 h-5 ${showLeaderboard ? "text-emerald-400" : "text-gray-400"}`} />
              </button>
            </div>
          </div>

          <div className="bg-[#151515] rounded-3xl border border-white/5 p-8 min-h-[500px] flex flex-col items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 z-0 opacity-20">
              <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,rgba(16,185,129,0.1),transparent_70%)]" />
            </div>
            
            <div className="relative z-10 w-full max-w-2xl">
              {renderGame()}
            </div>
          </div>

          <div className="mt-8 p-6 bg-[#151515] rounded-2xl border border-white/5">
            <div className="flex items-center gap-3 mb-4">
              <Info className="w-5 h-5 text-emerald-400" />
              <h2 className="text-lg font-bold">How to Play</h2>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              {game.description} Follow the on-screen instructions to play. 
              Your high score will be automatically saved to your profile.
            </p>
          </div>
        </div>

        {/* Sidebar - Leaderboard */}
        <AnimatePresence>
          {showLeaderboard && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="w-full lg:w-80"
            >
              <div className="bg-[#151515] rounded-3xl border border-white/5 p-6 sticky top-24">
                <div className="flex items-center gap-3 mb-6">
                  <Trophy className="w-6 h-6 text-emerald-400" />
                  <h2 className="text-xl font-bold tracking-tight">Leaderboard</h2>
                </div>

                <div className="space-y-4">
                  {leaderboard.length > 0 ? (
                    leaderboard.map((entry, i) => (
                      <div
                        key={i}
                        className={`flex items-center justify-between p-3 rounded-xl border ${
                          i === 0 ? "bg-emerald-500/10 border-emerald-500/20" : "bg-black/20 border-white/5"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`w-6 h-6 flex items-center justify-center rounded-full text-[10px] font-bold ${
                            i === 0 ? "bg-emerald-500 text-black" : "bg-white/10 text-gray-400"
                          }`}>
                            {i + 1}
                          </span>
                          <span className="text-sm font-medium">{entry.username}</span>
                        </div>
                        <span className="font-mono text-emerald-400 font-bold">{entry.high_score}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-gray-500 text-sm py-8">No scores yet. Be the first!</p>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default GamePlay;
