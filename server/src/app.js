import express from "express";
import cors from "cors";
import roomRoutes from "./routes/roomRoutes.js";
import { sequelize } from "./models/index.js"; // ✅ FIX
import questionRoutes from "./routes/questionRoutes.js";
import answerRoutes from "./routes/answerRoutes.js";
import resultRoutes from "./routes/resultRoutes.js";
import userRoutes from "./routes/userRoutes.js";

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/rooms", roomRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/answers", answerRoutes);
app.use("/api/results", resultRoutes);
app.use("/api/users", userRoutes);


// DB Sync
sequelize.sync({ alter: true })
    .then(() => console.log("✅ Tables synced"))
    .catch(err => console.error(err));

app.get("/", (req, res) => {
    res.send("API running");
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});