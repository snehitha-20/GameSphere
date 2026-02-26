export interface User {
  id: number;
  username: string;
}

export interface Game {
  id: string;
  name: string;
  description: string;
  type: "AI" | "PvP";
  image: string;
  category: string;
}

export interface Score {
  username: string;
  high_score: number;
}

export interface UserStats {
  game_id: string;
  high_score: number;
  games_played: number;
}
