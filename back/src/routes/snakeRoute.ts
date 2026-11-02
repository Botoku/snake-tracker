import express from "express";
import {
  createFeeding,
  createSnake,
  deleteSnakeContorller,
  getAllSnakeByOwnerId,
  getAllSnakeFeedings,
  getSnakeInfo,
} from "../controllers/snakeController.js";
import { verifyAuth } from "../middleware/requireAuth.js";

const snakeRouter = express.Router();

snakeRouter.get("/:ownerId", verifyAuth,getAllSnakeByOwnerId);
snakeRouter.post("/feedings/:snakeId", createFeeding);
snakeRouter.get("/feedings/:snakeId",verifyAuth, getAllSnakeFeedings);
snakeRouter.post("/", createSnake);
snakeRouter.get("/snake/:snakeId", getSnakeInfo);
snakeRouter.delete("/snake/:snakeId",verifyAuth, deleteSnakeContorller);

export default snakeRouter;
