import React, { useEffect, useState } from "react";
import { useAuth } from "../App";
import { api } from "../services/api";
import { UserStats, Game } from "../types";
import { GAMES } from "../constants";
import { Trophy, Gamepad2, TrendingUp, Clock, Play } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";

const Dashboard: React.FC = () => {
  const { user, token } = useAuth();
  const [stats, setStats] = useState<UserStats[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      if (token) {
        try {
          const data = await api.getUserStats(token);
          setStats(data);
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchStats();
  }, [token]);

  const totalGames = stats.reduce((acc, curr) => acc + curr.games_played, 0);
  const bestGame = [...stats].sort((a, b) => b.high_score - a.high_score)[0];
  const bestGameDetails = GAMES.find(g => g.id === bestGame?.game_id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12">
        <h1 className="text-4xl font-black tracking-tight mb-2">Welcome back, {user?.username}!</h1>
        <p className="text-gray-400">Here's what's happening with your gaming profile.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="bg-[#151515] border border-white/5 p-6 rounded-3xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-emerald-500/10 rounded-2xl">
              <Gamepad2 className="w-6 h-6 text-emerald-500" />
            </div>
            <span className="text-sm font-medium text-gray-400">Total Games Played</span>
          </div>
          <div className="text-3xl font-bold">{totalGames}</div>
        </div>

        <div className="bg-[#151515] border border-white/5 p-6 rounded-3xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-500/10 rounded-2xl">
              <Trophy className="w-6 h-6 text-blue-500" />
            </div>
            <span className="text-sm font-medium text-gray-400">Best Performance</span>
          </div>
          <div className="text-3xl font-bold">{bestGame?.high_score || 0}</div>
          <div className="text-xs text-gray-500 mt-1">{bestGameDetails?.name || "No games yet"}</div>
        </div>

        <div className="bg-[#151515] border border-white/5 p-6 rounded-3xl">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-purple-500/10 rounded-2xl">
              <TrendingUp className="w-6 h-6 text-purple-500" />
            </div>
            <span className="text-sm font-medium text-gray-400">Global Rank</span>
          </div>
          <div className="text-3xl font-bold">#42</div>
          <div className="text-xs text-gray-500 mt-1">Top 5% of players</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Recent Activity */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Your Stats</h2>
            <Link to="/games" className="text-sm text-emerald-400 hover:underline">View Library</Link>
          </div>
          
          <div className="bg-[#151515] border border-white/5 rounded-3xl overflow-hidden">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Game</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">High Score</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Played</th>
                  <th className="px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {stats.length > 0 ? (
                  stats.map((stat) => {
                    const game = GAMES.find(g => g.id === stat.game_id);
                    return (
                      <tr key={stat.game_id} className="hover:bg-white/5 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <img src={game?.image} className="w-10 h-10 rounded-lg object-cover" alt="" referrerPolicy="no-referrer" />
                            <span className="font-medium">{game?.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-mono text-emerald-400 font-bold">{stat.high_score}</td>
                        <td className="px-6 py-4 text-gray-400">{stat.games_played}</td>
                        <td className="px-6 py-4">
                          <Link to={`/play/${stat.game_id}`} className="p-2 hover:text-emerald-400 transition-colors">
                            <Play className="w-4 h-4 fill-current" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-gray-500">
                      No games played yet. Start your journey!
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recommended Games */}
        <div>
          <h2 className="text-2xl font-bold mb-6">Recommended</h2>
          <div className="space-y-4">
            {GAMES.filter(g => !stats.find(s => s.game_id === g.id)).slice(0, 3).map((game) => (
              <Link
                key={game.id}
                to={`/play/${game.id}`}
                className="flex items-center gap-4 p-4 bg-[#151515] border border-white/5 rounded-2xl hover:border-emerald-500/30 transition-all group"
              >
                <img src={game.image} className="w-16 h-16 rounded-xl object-cover" alt="" referrerPolicy="no-referrer" />
                <div>
                  <h3 className="font-bold group-hover:text-emerald-400 transition-colors">{game.name}</h3>
                  <p className="text-xs text-gray-500">{game.category} • {game.type}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
