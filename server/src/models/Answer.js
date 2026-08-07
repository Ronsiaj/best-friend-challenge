import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const Answer = sequelize.define("Answer", {
    answerText: {
        type: DataTypes.STRING,
        allowNull: false,
    },

    userId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },

    roomId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },

    questionId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
});

export default Answer;