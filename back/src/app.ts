import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth.js";
import routes from "./routes/index.js";
import { createFeedingTable, createSnakeTable } from "./models/snakeTables.js";
import rateLimit from "express-rate-limit";
import path, { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { errorHandler } from "./middleware/errorHandler.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || process.env.FRONTEND_URL_PROD,
    // origin: true,
    credentials: true,
  }),
);

console.log(
  process.env.FRONTEND_URL_PROD,
  process.env.FRONTEND_URL,
  "variables",
);
app.set("trust proxy", 1);
const limiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  limit: 80,
});
// Apply rate limiter to all requests
app.use(limiter);
app.use(
  "/auth",
  rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute
    limit: 15,
  }),
);
// Serve static files

// const __dirname = dirname(fileURLToPath(import.meta.url))
// app.use(express.static(path.join(__dirname, 'out' )))

// app.use((req,res, next) => {
//   res.sendFile(path.join(__dirname, 'out'))
// })

// Better auth
app.all("/auth/{*any}", toNodeHandler(auth));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/test", (req, res, next) => {
  // res.send(process.env.FRONTEND_URL_PROD)

  res.send("Hello from the snake tracker");
});

// app.use('/api', routes)
app.use("/", routes);

// Error handler
app.use(errorHandler);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

createSnakeTable();
createFeedingTable();

export default app;
