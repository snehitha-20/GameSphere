import { User, Game, Score, UserStats } from "../types";

const API_BASE = "/api";

export const api = {
  async signup(username: string, password: string): Promise<{ token: string; user: User }> {
    const res = await fetch(`${API_BASE}/auth/signup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) throw new Error((await res.json()).error);
    return res.json();
  },

  async login(username: string, password: string): Promise<{ token: string; user: User }> {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    if (!res.ok) throw new Error((await res.json()).error);
    return res.json();
  },

  async getMe(token: string): Promise<{ user: User }> {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("Unauthorized");
    return res.json();
  },

  async saveScore(token: string, game_id: string, score: number): Promise<void> {
    await fetch(`${API_BASE}/scores`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ game_id, score }),
    });
  },

  async getLeaderboard(game_id: string): Promise<Score[]> {
    const res = await fetch(`${API_BASE}/scores/leaderboard/${game_id}`);
    return res.json();
  },

  async getUserStats(token: string): Promise<UserStats[]> {
    const res = await fetch(`${API_BASE}/user/stats`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.json();
  },
};
