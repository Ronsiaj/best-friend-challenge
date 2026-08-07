import { Answer, User, Room, Question } from "../models/index.js";

// ➕ Submit Answer
export const submitAnswer = async (req, res) => {
    try {
        const { userId, roomId, questionId, answerText } = req.body;

        // Validate input
        if (!userId || !roomId || !questionId || !answerText) {
            return res.status(400).json({ message: "All fields are required" });
        }

        // Check if user exists
        const user = await User.findByPk(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        // Check if room exists
        const room = await Room.findByPk(roomId);
        if (!room) {
            return res.status(404).json({ message: "Room not found" });
        }

        // Check if question exists
        const question = await Question.findByPk(questionId);
        if (!question) {
            return res.status(404).json({ message: "Question not found" });
        }

        // Create answer
        const answer = await Answer.create({
            userId,
            roomId,
            questionId,
            answerText,
        });

        res.status(201).json({
            message: "Answer submitted",
            answer,
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};