import { User } from "../models/index.js";

export const createUser = async (req, res) => {
    try {
        const { name } = req.body;

        if (!name) {
            return res.status(400).json({ message: "Name is required" });
        }

        const user = await User.create({ name });

        return res.status(201).json({
            message: "User created successfully",
            user,
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ message: "Server error" });
    }
};
