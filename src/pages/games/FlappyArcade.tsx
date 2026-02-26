import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Zap, Trophy, RefreshCw, Bird } from "lucide-react";

interface FlappyArcadeProps {
  onGameOver: (score: number) => void;
}

const GRAVITY = 0.6;
const JUMP_FORCE = -8;
const PIPE_SPEED = 3;
const PIPE_SPAWN_RATE = 1500; // ms

const FlappyArcade: React.FC<FlappyArcadeProps> = ({ onGameOver }) => {
  const [birdY, setBirdY] = useState(250);
  const [birdVelocity, setBirdVelocity] = useState(0);
  const [pipes, setPipes] = useState<any[]>([]);
  const [score, setScore] = useState(0);
  const [gameState, setGameState] = useState<"start" | "playing" | "over">("start");
  const gameLoopRef = useRef<number | null>(null);
  const pipeSpawnRef = useRef<NodeJS.Timeout | null>(null);

  const jump = () => {
    if (gameState === "playing") {
      setBirdVelocity(JUMP_FORCE);
    } else if (gameState === "start") {
      startGame();
    } else if (gameState === "over") {
      startGame();
    }
  };

  const startGame = () => {
    setBirdY(250);
    setBirdVelocity(0);
    setPipes([]);
    setScore(0);
    setGameState("playing");
  };

  const spawnPipe = () => {
    const gap = 150;
    const minHeight = 50;
    const maxHeight = 500 - gap - minHeight;
    const height = Math.floor(Math.random() * (maxHeight - minHeight)) + minHeight;
    
    setPipes((prev) => [...prev, { x: 400, height, gap, passed: false }]);
  };

  useEffect(() => {
    if (gameState === "playing") {
      pipeSpawnRef.current = setInterval(spawnPipe, PIPE_SPAWN_RATE);
      return () => clearInterval(pipeSpawnRef.current!);
    }
  }, [gameState]);

  useEffect(() => {
    if (gameState === "playing") {
      const update = () => {
        setBirdVelocity((v) => v + GRAVITY);
        setBirdY((y) => {
          const newY = y + birdVelocity;
          if (newY < 0 || newY > 480) {
            handleGameOver();
            return y;
          }
          return newY;
        });

        setPipes((prev) => {
          const newPipes = prev
            .map((p) => ({ ...p, x: p.x - PIPE_SPEED }))
            .filter((p) => p.x > -60);

          // Collision detection
          for (const p of newPipes) {
            if (p.x < 80 && p.x > 20) {
              if (birdY < p.height || birdY > p.height + p.gap) {
                handleGameOver();
              }
            }
            if (!p.passed && p.x < 20) {
              p.passed = true;
              setScore((s) => s + 1);
            }
          }
          return newPipes;
        });

        gameLoopRef.current = requestAnimationFrame(update);
      };

      gameLoopRef.current = requestAnimationFrame(update);
      return () => cancelAnimationFrame(gameLoopRef.current!);
    }
  }, [gameState, birdY, birdVelocity]);

  const handleGameOver = () => {
    setGameState("over");
    onGameOver(score * 10);
  };

  return (
    <div className="flex flex-col items-center">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-black mb-2">Flappy Bird</h2>
        <div className="text-xl font-mono text-emerald-400 font-bold">Score: {score}</div>
      </div>

      <div 
        onClick={jump}
        className="relative w-full max-w-[400px] h-[500px] bg-blue-500/10 border-2 border-white/10 rounded-2xl overflow-hidden cursor-pointer"
      >
        <AnimatePresence>
          {gameState === "start" && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm"
            >
              <Bird className="w-12 h-12 text-emerald-500 mb-4 animate-bounce" />
              <button className="px-8 py-3 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 transition-all">
                Click to Fly
              </button>
            </motion.div>
          )}

          {gameState === "over" && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm"
            >
              <Trophy className="w-12 h-12 text-emerald-400 mb-4" />
              <h3 className="text-2xl font-black mb-2">Game Over!</h3>
              <div className="text-xl font-mono text-emerald-400 mb-6 font-bold">{score}</div>
              <button className="px-8 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-bold transition-all flex items-center gap-2">
                <RefreshCw className="w-4 h-4" />
                Try Again
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bird */}
        <div 
          className="absolute left-10 w-8 h-8 bg-emerald-500 rounded-lg shadow-lg shadow-emerald-500/30 transition-transform"
          style={{ 
            top: birdY, 
            transform: `rotate(${Math.min(Math.max(birdVelocity * 3, -20), 90)}deg)` 
          }}
        />

        {/* Pipes */}
        {pipes.map((p, i) => (
          <React.Fragment key={i}>
            <div 
              className="absolute bg-emerald-800/60 border-l-4 border-emerald-500/30"
              style={{ left: p.x, top: 0, width: 50, height: p.height }}
            />
            <div 
              className="absolute bg-emerald-800/60 border-l-4 border-emerald-500/30"
              style={{ left: p.x, top: p.height + p.gap, width: 50, height: 500 - p.height - p.gap }}
            />
          </React.Fragment>
        ))}
      </div>

      <div className="mt-8 text-gray-500 text-sm">
        Click or tap to jump and fly through the pipes.
      </div>
    </div>
  );
};

export default FlappyArcade;
