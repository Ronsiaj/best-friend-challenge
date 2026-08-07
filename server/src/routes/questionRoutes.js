import express from "express";
import { addQuestion, createBulkQuestions, getQuestions } from "../controllers/questionController.js";

const router = express.Router();

router.post("/", createBulkQuestions);
router.post("/add", addQuestion);
router.get("/", getQuestions);
router.get("/:roomId", getQuestions);

export default router;