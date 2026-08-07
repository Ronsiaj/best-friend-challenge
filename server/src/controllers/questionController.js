import { Question } from "../models/index.js";
import { Op } from "sequelize";

// ➕ Add Single Question
export const addQuestion = async (req, res) => {
    try {
        const { questionText, roomId } = req.body;

        if (!questionText) {
            return res.status(400).json({ message: "Question text is required" });
        }

        const question = await Question.create({
            questionText,
            roomId: roomId ? Number(roomId) : null,
        });

        res.status(201).json({
            message: "Question added",
            question,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// ➕ Add Bulk Questions (POST /api/questions)
export const createBulkQuestions = async (req, res) => {
    try {
        const { roomId, questions } = req.body;

        if (!questions || !Array.isArray(questions) || questions.length === 0) {
            return res.status(400).json({ message: "Questions array is required" });
        }

        const questionRecords = await Promise.all(
            questions.map(qText => Question.create({
                questionText: qText,
                roomId: roomId ? Number(roomId) : null,
            }))
        );

        res.status(201).json({
            message: "Questions added successfully",
            questions: questionRecords,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

// 📥 Get Questions (filtered by roomId or global)
export const getQuestions = async (req, res) => {
    try {
        const roomId = req.params.roomId || req.query.roomId;
        let where = {};

        if (roomId) {
            where = {
                roomId: Number(roomId),
            };
        } else {
            where = {
                roomId: null,
            };
        }

        const questions = await Question.findAll({ where });

        res.status(200).json({
            count: questions.length,
            questions,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};