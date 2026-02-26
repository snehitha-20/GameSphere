import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Zap, Timer, Cpu, Trophy, AlertCircle } from "lucide-react";

interface ReactionRobotProps {
  onGameOver: (score: number) => void;
}

const ReactionRobot: React.FC<ReactionRobotProps> = ({ onGameOver }) => {
  const [gameState, setGameState] = useState<"start" | "waiting" | "ready" | "result">("start");
  const [startTime, setStartTime] = useState(0);
  const [reactionTime, setReactionTime] = useState(0);
  const [robotTime, setRobotTime] = useState(0);
  const [message, setMessage] = useState("Wait for Green");
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const robotReactionRange = [200, 350]; // Robot reacts between 200ms and 350ms

  const startTest = () => {
    setGameState("waiting");
    setMessage("Wait for Green...");
    const delay = Math.floor(Math.random() * 3000) + 2000; // 2-5 seconds
    timerRef.current = setTimeout(() => {
      setGameState("ready");
      setStartTime(Date.now());
      setMessage("CLICK NOW!");
    }, delay);
  };

  const handleClick = () => {
    if (gameState === "waiting") {
      if (timerRef.current) clearTimeout(timerRef.current);
      setGameState("result");
      setReactionTime(-1); // Too early
      setMessage("Too early! Try again.");
    } else if (gameState === "ready") {
      const time = Date.now() - startTime;
      setReactionTime(time);
      const rTime = Math.floor(Math.random() * (robotReactionRange[1] - robotReactionRange[0])) + robotReactionRange[0];
      setRobotTime(rTime);
      setGameState("result");
      
      if (time < rTime) {
        setMessage("You beat the Robot! 🎉");
        onGameOver(Math.max(10, 500 - time));
      } else {
        setMessage("Robot was faster! 🤖");
        onGameOver(10);
      }
    }
  };

  const reset = () => {
    setGameState("start");
    setReactionTime(0);
    setRobotTime(0);
  };

  return (
    <div className="flex flex-col items-center">
      <div className="mb-12 text-center">
        <div className="inline-flex p-4 bg-emerald-500/10 rounded-3xl mb-6">
          <Zap className="w-12 h-12 text-emerald-500" />
        </div>
        <h2 className="text-3xl font-black mb-2">Reaction vs Robot</h2>
        <p className="text-gray-400">Can you react faster than a machine?</p>
      </div>

      <div 
        onClick={handleClick}
        className={`w-full max-w-md aspect-video rounded-3xl border-4 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${
          gameState === "waiting" ? "bg-red-500/20 border-red-500" :
          gameState === "ready" ? "bg-emerald-500/20 border-emerald-500" :
          "bg-black/20 border-white/10"
        }`}
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={message}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="text-center p-8"
          >
            {gameState === "start" ? (
              <div onClick={(e) => { e.stopPropagation(); startTest(); }} className="flex flex-col items-center gap-4">
                <PlayIcon className="w-16 h-16 text-emerald-500" />
                <button className="px-8 py-3 bg-emerald-500 text-black font-bold rounded-xl hover:bg-emerald-400 transition-all">
                  Start Test
                </button>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-4">
                <h3 className="text-3xl font-black tracking-tight">{message}</h3>
                {gameState === "result" && reactionTime > 0 && (
                  <div className="flex gap-8 mt-4">
                    <div className="text-center">
                      <div className="text-xs font-bold uppercase text-gray-500 mb-1">You</div>
                      <div className="text-2xl font-mono font-bold text-emerald-400">{reactionTime}ms</div>
                    </div>
                    <div className="text-center border-l border-white/10 pl-8">
                      <div className="text-xs font-bold uppercase text-gray-500 mb-1">Robot</div>
                      <div className="text-2xl font-mono font-bold text-blue-400">{robotTime}ms</div>
                    </div>
                  </div>
                )}
                {gameState === "result" && (
                  <button 
                    onClick={(e) => { e.stopPropagation(); reset(); }}
                    className="mt-6 px-6 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-bold transition-all"
                  >
                    Try Again
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-8 flex items-center gap-2 text-gray-500 text-sm">
        <AlertCircle className="w-4 h-4" />
        <span>Wait for the screen to turn green, then click as fast as you can.</span>
      </div>
    </div>
  );
};

const PlayIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M8 5v14l11-7z" />
  </svg>
);

export default ReactionRobot;
