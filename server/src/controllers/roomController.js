import { Room, User, Answer } from "../models/index.js";

// Generate random room code
const generateRoomCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
};

export const createRoom = async (req, res) => {
    try {
        const { name, userId } = req.body;

        let finalUserId;

        if (userId) {
            // Check if user exists
            const user = await User.findByPk(userId);
            if (!user) {
                return res.status(404).json({ message: "User not found" });
            }
            finalUserId = user.id;
        } else {
            if (!name) {
                return res.status(400).json({ message: "Name or User ID is required" });
            }
            // Create user
            const user = await User.create({ name });
            finalUserId = user.id;
        }

        // Generate room code
        const roomCode = generateRoomCode();

        // Create room
        const room = await Room.create({
            roomCode,
            createdBy: finalUserId,
        });

        return res.status(201).json({
            message: "Room created successfully",
            roomCode,
            roomId: room.id,
            userId: finalUserId,
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

export const joinRoom = async (req, res) => {
    try {
        const { name, userId, roomCode } = req.body;

        if (!roomCode) {
            return res.status(400).json({ message: "Room code required" });
        }

        // Check if room exists
        const room = await Room.findOne({ where: { roomCode } });

        if (!room) {
            return res.status(404).json({ message: "Room not found" });
        }

        let finalUserId;

        if (userId) {
            // Check if user exists
            const user = await User.findByPk(userId);
            if (!user) {
                return res.status(404).json({ message: "User not found" });
            }
            finalUserId = user.id;
        } else {
            if (!name) {
                return res.status(400).json({ message: "Name or User ID required" });
            }
            // Create user
            const user = await User.create({ name });
            finalUserId = user.id;
        }

        return res.status(200).json({
            message: "Joined room successfully",
            roomCode,
            roomId: room.id,
            userId: finalUserId,
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};

export const getRoomDetails = async (req, res) => {
    try {
        const { roomCode } = req.params;
        const room = await Room.findOne({
            where: { roomCode },
            include: [
                { model: User, as: "creator" }
            ]
        });

        if (!room) {
            return res.status(404).json({ message: "Room not found" });
        }

        // Find all unique users who answered in this room
        const answers = await Answer.findAll({
            where: { roomId: room.id },
            include: [{ model: User, as: "user" }]
        });

        // Extract unique users
        const usersMap = {};
        answers.forEach(ans => {
            if (ans.user) {
                usersMap[ans.user.id] = ans.user;
            }
        });
        const participants = Object.values(usersMap);

        return res.status(200).json({
            room,
            participants
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
};