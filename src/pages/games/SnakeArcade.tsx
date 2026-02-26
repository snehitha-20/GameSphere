import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Timer, Zap, Trophy, RefreshCw, ArrowUp, ArrowDown, ArrowLeft, ArrowRight } from "lucide-react";

interface SnakeArcadeProps {
  onGameOver: (score: number) => void;
}

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };

const SnakeArcade: React.FC<SnakeArcadeProps> = ({ onGameOver }) => {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<"start" | "playing" | "over">("start");
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);

  const generateFood = () => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const onSnake = snake.some((s) => s.x === newFood!.x && s.y === newFood!.y);
      if (!onSnake) break;
    }
    setFood(newFood);
  };

  const moveSnake = () => {
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

    // Wall collision
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      handleGameOver();
      return;
    }

    // Self collision
    if (snake.some((s) => s.x === head.x && s.y === head.y)) {
      handleGameOver();
      return;
    }

    const newSnake = [head, ...snake];

    // Food collision
    if (head.x === food.x && head.y === food.y) {
      setScore((s) => s + 10);
      generateFood();
    } else {
      newSnake.pop();
    }

    setSnake(newSnake);
  };

  const handleGameOver = () => {
    setGameState("over");
    if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    onGameOver(score);
  };

  const startGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setGameState("playing");
    generateFood();
  };

  useEffect(() => {
    if (gameState === "playing") {
      gameLoopRef.current = setInterval(moveSnake, 150);
      return () => clearInterval(gameLoopRef.current!);
    }
  }, [gameState, snake, direction]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowUp": if (direction.y === 0) setDirection({ x: 0, y: -1 }); break;
        case "ArrowDown": if (direction.y === 0) setDirection({ x: 0, y: 1 }); break;
        case "ArrowLeft": if (direction.x === 0) setDirection({ x: -1, y: 0 }); break;
        case "ArrowRight": if (direction.x === 0) setDirection({ x: 1, y: 0 }); break;
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [direction]);

  return (
    <div className="flex flex-col items-center">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-black mb-2">Snake Game</h2>
        <div className="text-xl font-mono text-emerald-400 font-bold">Score: {score}</div>
      </div>

      <div className="relative w-full max-w-[400px] aspect-square bg-black/40 border-2 border-white/10 rounded-2xl overflow-hidden">
        {gameState === "start" && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
            <Zap className="w-12 h-12 text-emerald-500 mb-4" />
            <button onClick={startGame} className="px-8 py-3 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 transition-all">
              Start Game
            </button>
            <p className="text-xs text-gray-500 mt-4">Use Arrow Keys to move</p>
          </div>
        )}

        {gameState === "over" && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm">
            <Trophy className="w-12 h-12 text-emerald-400 mb-4" />
            <h3 className="text-2xl font-black mb-2">Game Over!</h3>
            <div className="text-xl font-mono text-emerald-400 mb-6 font-bold">{score}</div>
            <button onClick={startGame} className="px-8 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-bold transition-all flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />
              Try Again
            </button>
          </div>
        )}

        <div className="grid grid-cols-20 grid-rows-20 w-full h-full">
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            const isSnake = snake.some((s) => s.x === x && s.y === y);
            const isHead = snake[0].x === x && snake[0].y === y;
            const isFood = food.x === x && food.y === y;

            return (
              <div
                key={i}
                className={`w-full h-full border-[0.5px] border-white/5 ${
                  isHead ? "bg-emerald-400 rounded-sm" : 
                  isSnake ? "bg-emerald-600/60" : 
                  isFood ? "bg-red-500 rounded-full scale-75 animate-pulse" : 
                  ""
                }`}
              />
            );
          })}
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-2 md:hidden">
        <div />
        <button onClick={() => direction.y === 0 && setDirection({ x: 0, y: -1 })} className="p-4 bg-white/5 rounded-xl"><ArrowUp className="w-6 h-6" /></button>
        <div />
        <button onClick={() => direction.x === 0 && setDirection({ x: -1, y: 0 })} className="p-4 bg-white/5 rounded-xl"><ArrowLeft className="w-6 h-6" /></button>
        <button onClick={() => direction.y === 0 && setDirection({ x: 0, y: 1 })} className="p-4 bg-white/5 rounded-xl"><ArrowDown className="w-6 h-6" /></button>
        <button onClick={() => direction.x === 0 && setDirection({ x: 1, y: 0 })} className="p-4 bg-white/5 rounded-xl"><ArrowRight className="w-6 h-6" /></button>
      </div>
    </div>
  );
};

export default SnakeArcade;
