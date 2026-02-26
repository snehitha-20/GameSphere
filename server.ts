import express from "express";
import { createServer as createHttpServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const JWT_SECRET = process.env.JWT_SECRET || "gamesphere-secret-key-123";
const PORT = 3000;

// Database Setup
const db = new Database("gamesphere.db");
db.pragma("journal_mode = WAL");

// Initialize Tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    game_id TEXT NOT NULL,
    score INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

async function startServer() {
  const app = express();
  const httpServer = createHttpServer(app);
  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  app.use(express.json());

  // --- Auth Middleware ---
  const authenticateToken = (req: any, res: any, next: any) => {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) return res.status(401).json({ error: "Unauthorized" });

    jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
      if (err) return res.status(403).json({ error: "Forbidden" });
      req.user = user;
      next();
    });
  };

  // --- Auth Routes ---
  app.post("/api/auth/signup", async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: "Missing fields" });

    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const stmt = db.prepare("INSERT INTO users (username, password) VALUES (?, ?)");
      const info = stmt.run(username, hashedPassword);
      
      const token = jwt.sign({ id: info.lastInsertRowid, username }, JWT_SECRET);
      res.json({ token, user: { id: info.lastInsertRowid, username } });
    } catch (err: any) {
      if (err.message.includes("UNIQUE constraint failed")) {
        return res.status(400).json({ error: "Username already exists" });
      }
      res.status(500).json({ error: "Internal server error" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { username, password } = req.body;
    const user = db.prepare("SELECT * FROM users WHERE username = ?").get(username) as any;

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET);
    res.json({ token, user: { id: user.id, username: user.username } });
  });

  app.get("/api/auth/me", authenticateToken, (req: any, res) => {
    res.json({ user: req.user });
  });

  // --- Score Routes ---
  app.post("/api/scores", authenticateToken, (req: any, res) => {
    const { game_id, score } = req.body;
    const user_id = req.user.id;

    const stmt = db.prepare("INSERT INTO scores (user_id, game_id, score) VALUES (?, ?, ?)");
    stmt.run(user_id, game_id, score);
    res.json({ success: true });
  });

  app.get("/api/scores/leaderboard/:game_id", (req, res) => {
    const { game_id } = req.params;
    const scores = db.prepare(`
      SELECT users.username, MAX(scores.score) as high_score
      FROM scores
      JOIN users ON scores.user_id = users.id
      WHERE game_id = ?
      GROUP BY users.id
      ORDER BY high_score DESC
      LIMIT 10
    `).all(game_id);
    res.json(scores);
  });

  app.get("/api/user/stats", authenticateToken, (req: any, res) => {
    const user_id = req.user.id;
    const stats = db.prepare(`
      SELECT game_id, MAX(score) as high_score, COUNT(*) as games_played
      FROM scores
      WHERE user_id = ?
      GROUP BY game_id
    `).all(user_id);
    res.json(stats);
  });

  // --- Socket.io for Multiplayer ---
  const rooms = new Map<string, any>();

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("join-room", ({ roomId, username }) => {
      socket.join(roomId);
      if (!rooms.has(roomId)) {
        rooms.set(roomId, { players: [] });
      }
      const room = rooms.get(roomId);
      if (room.players.length < 2) {
        room.players.push({ id: socket.id, username });
        io.to(roomId).emit("room-status", room);
      }
    });

    socket.on("game-move", ({ roomId, move }) => {
      socket.to(roomId).emit("opponent-move", move);
    });

    socket.on("chat-message", ({ roomId, message, username }) => {
      io.to(roomId).emit("new-message", { username, message });
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
      // Basic cleanup could be added here
    });
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
