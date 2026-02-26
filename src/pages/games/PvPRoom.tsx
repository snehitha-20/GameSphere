import React, { useState, useEffect } from "react";
import { getSocket } from "../../services/socket";
import { useAuth } from "../../App";
import { Users, Copy, Check, Loader2 } from "lucide-react";

interface PvPRoomProps {
  gameId: string;
  children: (socket: any, roomId: string, players: any[]) => React.ReactNode;
}

const PvPRoom: React.FC<PvPRoomProps> = ({ gameId, children }) => {
  const { user } = useAuth();
  const [roomId, setRoomId] = useState("");
  const [joined, setJoined] = useState(false);
  const [players, setPlayers] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);

  const socket = getSocket();

  useEffect(() => {
    socket.on("room-status", (room: any) => {
      setPlayers(room.players);
    });

    return () => {
      socket.off("room-status");
    };
  }, []);

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    if (roomId && user) {
      socket.emit("join-room", { roomId: `${gameId}-${roomId}`, username: user.username });
      setJoined(true);
    }
  };

  const createRoom = () => {
    const newId = Math.random().toString(36).substring(7);
    setRoomId(newId);
  };

  const copyRoomId = () => {
    navigator.clipboard.writeText(roomId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!joined) {
    return (
      <div className="w-full max-w-md mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex p-3 bg-blue-500/10 rounded-2xl mb-4">
            <Users className="w-8 h-8 text-blue-500" />
          </div>
          <h2 className="text-2xl font-bold">Multiplayer Room</h2>
          <p className="text-gray-400 text-sm">Create or join a room to play with a friend</p>
        </div>

        <form onSubmit={handleJoin} className="space-y-4">
          <div className="relative">
            <input
              type="text"
              value={roomId}
              onChange={(e) => setRoomId(e.target.value)}
              placeholder="Enter Room ID"
              className="w-full bg-black/40 border border-white/10 rounded-2xl py-4 px-6 text-white focus:outline-none focus:border-blue-500 transition-all"
              required
            />
            {roomId && (
              <button
                type="button"
                onClick={copyRoomId}
                className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-gray-500 hover:text-white transition-colors"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              onClick={createRoom}
              className="py-4 bg-white/5 border border-white/10 rounded-2xl font-bold hover:bg-white/10 transition-all"
            >
              Generate ID
            </button>
            <button
              type="submit"
              className="py-4 bg-blue-500 text-white font-bold rounded-2xl hover:bg-blue-400 transition-all shadow-lg shadow-blue-500/20"
            >
              Join Room
            </button>
          </div>
        </form>
      </div>
    );
  }

  if (players.length < 2) {
    return (
      <div className="text-center py-12">
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-6" />
        <h2 className="text-2xl font-bold mb-2">Waiting for Opponent...</h2>
        <p className="text-gray-400 mb-8">Share your Room ID with a friend to start playing</p>
        <div className="inline-flex items-center gap-3 px-6 py-3 bg-white/5 border border-white/10 rounded-2xl">
          <span className="font-mono font-bold text-blue-400">{roomId}</span>
          <button onClick={copyRoomId} className="p-1 hover:text-white transition-colors">
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      </div>
    );
  }

  return <>{children(socket, `${gameId}-${roomId}`, players)}</>;
};

export default PvPRoom;
