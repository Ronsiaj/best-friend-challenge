import { Answer, Question } from "../models/index.js";
import { Op } from "sequelize";

// 🎯 Get Result with detailed comparisons
export const getResult = async (req, res) => {
    try {
        const { roomId, user1Id, user2Id } = req.body;

        if (!roomId || !user1Id || !user2Id) {
            return res.status(400).json({ message: "roomId, user1Id, and user2Id are required" });
        }

        // Get answers of both users
        const user1Answers = await Answer.findAll({
            where: { roomId, userId: user1Id },
        });

        const user2Answers = await Answer.findAll({
            where: { roomId, userId: user2Id },
        });

        // Get questions to show text
        const questions = await Question.findAll({
            where: {
                [Op.or]: [
                    { roomId },
                    { roomId: null }
                ]
            }
        });

        let score = 0;
        const total = user1Answers.length;
        const comparisons = [];

        // Compare answers
        user1Answers.forEach(a1 => {
            const match = user2Answers.find(
                a2 => a2.questionId === a1.questionId
            );

            const q = questions.find(item => item.id === a1.questionId);

            const isMatch = match && match.answerText.trim().toLowerCase() === a1.answerText.trim().toLowerCase();
            if (isMatch) {
                score++;
            }

            comparisons.push({
                questionId: a1.questionId,
                questionText: q ? q.questionText : "Question Text",
                user1Answer: a1.answerText,
                user2Answer: match ? match.answerText : "Unanswered",
                isMatch: !!isMatch,
            });
        });

        const percentage = total ? (score / total) * 100 : 0;

        return res.json({
            score,
            total,
            percentage: Math.round(percentage),
            details: comparisons,
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};