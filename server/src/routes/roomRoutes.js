import express from "express";
import { createRoom, joinRoom, getRoomDetails } from "../controllers/roomController.js";

const router = express.Router();

router.post("/create", createRoom);
router.post("/join", joinRoom);
router.get("/:roomCode", getRoomDetails);

export default router;