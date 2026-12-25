import "dotenv/config";
import express from "express";
import connectDB from "./db/connectDB.js";
import bodyParser from "body-parser";
import cors from "cors";
import cookieParser from "cookie-parser";
import passport from "./config/passport.js";
import { createServer } from "http";
import { Server } from "socket.io";

// Routes
import orderRoutes from "./routes/order.js";
import holdingRoutes from "./routes/holding.js";
import positonRoutes from "./routes/position.js";
import fundRoutes from "./routes/fund.js";
import authRoutes from "./routes/auth.js";
import watchlistRoutes from "./routes/watchlistRoutes.js";
import watchlistsRoutes from "./routes/watchlistsRoutes.js";
import priceAlertRoutes from "./routes/priceAlertRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import marketRoutes from "./routes/marketRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import riskRoutes from "./routes/riskRoutes.js";
import journalRoutes from "./routes/journalRoutes.js";
import backtestRoutes from "./routes/backtestRoutes.js";
import tournamentRoutes from "./routes/tournamentRoutes.js";

import { connectTrueData } from "./services/trueDataService.js";
import { syncActiveTournamentsLifecycle } from "./services/tournamentService.js";
import { createCorsOptions } from "./utils/corsConfig.js";

const app = express();
app.set("trust proxy", 1);

const PORT = Number(process.env.PORT || 3000);
const corsOptions = createCorsOptions(process.env);

// Create HTTP server
const server = createServer(app);

// Create Socket.IO server
export const io = new Server(server, {
      cors: corsOptions,
});

// Middleware
app.use(cors(corsOptions));

app.use(bodyParser.json());

app.use(passport.initialize());

app.use(cookieParser());

// Routes
app.use("/api/orders", orderRoutes);

app.use("/api/holdings", holdingRoutes);

app.use("/api/positions", positonRoutes);

app.use("/api/funds", fundRoutes);

app.use("/api/auth", authRoutes);

app.use(
      "/api/notifications",
      notificationRoutes,
);

app.use("/api/ai", aiRoutes);

app.use("/api/watchlist", watchlistRoutes);
app.use("/api/watchlists", watchlistsRoutes);

// New: price alerts
app.use("/api/price-alerts", priceAlertRoutes);

app.use("/api/market", marketRoutes);

app.use("/api/analytics", analyticsRoutes);

app.use("/api/risk", riskRoutes);

app.use("/api/journal", journalRoutes);

app.use("/api/backtest", backtestRoutes);

app.use("/api/tournaments", tournamentRoutes);

app.get("/", (req, res) => {
      res.status(200).json({
            status: "OK",
            message: "Zerodha Clone Backend is running",
      });
});

app.get("/health", (req, res) => {
      res.status(200).json({
            status: "OK",
            message: "Zerodha Clone Backend is running",
      });
});

app.use((err, req, res, next) => {
      if (res.headersSent) {
            return next(err);
      }

      const statusCode = err.statusCode || err.status || 500;
      console.error("Unhandled request error:", err.message);

      return res.status(statusCode).json({
            success: false,
            message:
                  statusCode >= 500 && process.env.NODE_ENV === "production"
                        ? "Internal server error"
                        : err.message || "Internal server error",
      });
});
// ===============================
// SOCKET.IO
// ===============================

io.on("connection", (socket) => {
      console.log(
            "Socket connected:",
            socket.id,
      );

      socket.on(
            "join-user-room",
            (userId) => {
                  if (!userId) {
                        return;
                  }

                  const roomName = `user:${userId}`;

                  socket.join(roomName);

                  console.log(
                        `User ${userId} joined room ${roomName}`,
                  );
            },
      );

      // Tournament leaderboard room — participants join to get live updates
      socket.on("join-tournament-room", (tournamentId) => {
            if (!tournamentId) return;
            const room = `tournament:${tournamentId}`;
            socket.join(room);
      });

      socket.on("leave-tournament-room", (tournamentId) => {
            if (!tournamentId) return;
            socket.leave(`tournament:${tournamentId}`);
      });

      socket.on("disconnect", () => {
            console.log(
                  "Socket disconnected:",
                  socket.id,
            );
      });
});


// ===============================
// START SERVER
// ===============================

const startServer = async () => {
      try {
            if (!process.env.JWT_SECRET?.trim()) {
                  throw new Error("JWT_SECRET is not set. Add it to backend/.env or host environment variables.");
            }

            await connectDB();

            console.log("MongoDB connected");

            connectTrueData();

            server.listen(PORT, () => {
                  console.log(
                        `Server is listening on port ${PORT}`,
                  );
                  // Periodic tournament lifecycle background worker (every 30 seconds)
                  setInterval(syncActiveTournamentsLifecycle, 30000);
            });
      } catch (error) {
            console.error(
                  "Server startup failed:",
                  error.message,
            );
            process.exitCode = 1;
      }
};

startServer();