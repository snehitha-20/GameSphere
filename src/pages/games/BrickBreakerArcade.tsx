import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Zap, Trophy, RefreshCw, Play } from "lucide-react";

interface BrickBreakerArcadeProps {
  onGameOver: (score: number) => void;
}

const CANVAS_WIDTH = 400;
const CANVAS_HEIGHT = 500;
const PADDLE_WIDTH = 75;
const PADDLE_HEIGHT = 10;
const BALL_RADIUS = 8;
const BRICK_ROWS = 5;
const BRICK_COLS = 5;
const BRICK_WIDTH = 70;
const BRICK_HEIGHT = 20;
const BRICK_PADDING = 10;
const BRICK_OFFSET_TOP = 30;
const BRICK_OFFSET_LEFT = 30;

const BrickBreakerArcade: React.FC<BrickBreakerArcadeProps> = ({ onGameOver }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState<"start" | "playing" | "over">("start");
  const [score, setScore] = useState(0);
  const gameLoopRef = useRef<number | null>(null);

  const paddleX = useRef(CANVAS_WIDTH / 2 - PADDLE_WIDTH / 2);
  const ballX = useRef(CANVAS_WIDTH / 2);
  const ballY = useRef(CANVAS_HEIGHT - 30);
  const ballDX = useRef(2);
  const ballDY = useRef(-2);
  const bricks = useRef<any[]>([]);

  const initBricks = () => {
    bricks.current = [];
    for (let c = 0; c < BRICK_COLS; c++) {
      bricks.current[c] = [];
      for (let r = 0; r < BRICK_ROWS; r++) {
        bricks.current[c][r] = { x: 0, y: 0, status: 1 };
      }
    }
  };

  const startGame = () => {
    initBricks();
    paddleX.current = CANVAS_WIDTH / 2 - PADDLE_WIDTH / 2;
    ballX.current = CANVAS_WIDTH / 2;
    ballY.current = CANVAS_HEIGHT - 30;
    ballDX.current = 2;
    ballDY.current = -2;
    setScore(0);
    setGameState("playing");
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw Bricks
    for (let c = 0; c < BRICK_COLS; c++) {
      for (let r = 0; r < BRICK_ROWS; r++) {
        if (bricks.current[c][r].status === 1) {
          const brickX = c * (BRICK_WIDTH + BRICK_PADDING) + BRICK_OFFSET_LEFT;
          const brickY = r * (BRICK_HEIGHT + BRICK_PADDING) + BRICK_OFFSET_TOP;
          bricks.current[c][r].x = brickX;
          bricks.current[c][r].y = brickY;
          ctx.beginPath();
          ctx.rect(brickX, brickY, BRICK_WIDTH, BRICK_HEIGHT);
          ctx.fillStyle = "#10b981";
          ctx.fill();
          ctx.closePath();
        }
      }
    }

    // Draw Ball
    ctx.beginPath();
    ctx.arc(ballX.current, ballY.current, BALL_RADIUS, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.closePath();

    // Draw Paddle
    ctx.beginPath();
    ctx.rect(paddleX.current, CANVAS_HEIGHT - PADDLE_HEIGHT, PADDLE_WIDTH, PADDLE_HEIGHT);
    ctx.fillStyle = "#10b981";
    ctx.fill();
    ctx.closePath();

    // Collision detection
    for (let c = 0; c < BRICK_COLS; c++) {
      for (let r = 0; r < BRICK_ROWS; r++) {
        const b = bricks.current[c][r];
        if (b.status === 1) {
          if (ballX.current > b.x && ballX.current < b.x + BRICK_WIDTH && ballY.current > b.y && ballY.current < b.y + BRICK_HEIGHT) {
            ballDY.current = -ballDY.current;
            b.status = 0;
            setScore((s) => s + 10);
            if (bricks.current.every((col) => col.every((brick: any) => brick.status === 0))) {
              handleGameOver(true);
            }
          }
        }
      }
    }

    // Wall collision
    if (ballX.current + ballDX.current > CANVAS_WIDTH - BALL_RADIUS || ballX.current + ballDX.current < BALL_RADIUS) {
      ballDX.current = -ballDX.current;
    }
    if (ballY.current + ballDY.current < BALL_RADIUS) {
      ballDY.current = -ballDY.current;
    } else if (ballY.current + ballDY.current > CANVAS_HEIGHT - BALL_RADIUS) {
      if (ballX.current > paddleX.current && ballX.current < paddleX.current + PADDLE_WIDTH) {
        ballDY.current = -ballDY.current;
      } else {
        handleGameOver(false);
      }
    }

    ballX.current += ballDX.current;
    ballY.current += ballDY.current;

    gameLoopRef.current = requestAnimationFrame(draw);
  };

  const handleGameOver = (win: boolean) => {
    setGameState("over");
    if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    onGameOver(score);
  };

  useEffect(() => {
    if (gameState === "playing") {
      gameLoopRef.current = requestAnimationFrame(draw);
      return () => {
        if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
      };
    }
  }, [gameState]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const relativeX = e.clientX - rect.left;
    if (relativeX > 0 && relativeX < CANVAS_WIDTH) {
      paddleX.current = relativeX - PADDLE_WIDTH / 2;
    }
  };

  return (
    <div className="flex flex-col items-center">
      <div className="mb-8 text-center">
        <h2 className="text-2xl font-black mb-2">Brick Breaker</h2>
        <div className="text-xl font-mono text-emerald-400 font-bold">Score: {score}</div>
      </div>

      <div className="relative w-full max-w-[400px] bg-black/40 border-2 border-white/10 rounded-2xl overflow-hidden">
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
              <h3 className="text-2xl font-black mb-2">Game Over!</h3>
              <div className="text-xl font-mono text-emerald-400 mb-6 font-bold">{score}</div>
              <button onClick={startGame} className="px-8 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-bold transition-all flex items-center gap-2">
                <RefreshCw className="w-4 h-4" />
                Try Again
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          onMouseMove={handleMouseMove}
          className="w-full h-full cursor-none"
        />
      </div>

      <div className="mt-8 text-gray-500 text-sm">
        Move your mouse to control the paddle and break all the bricks!
      </div>
    </div>
  );
};

export default BrickBreakerArcade;
