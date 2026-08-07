import sequelize from "../config/db.js";
import User from "./User.js";
import Room from "./Room.js";
import Question from "./Question.js";
import Answer from "./Answer.js";

// Define Associations

// User <-> Room (Creator association)
User.hasMany(Room, {
    foreignKey: "createdBy",
    as: "createdRooms",
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
});
Room.belongsTo(User, {
    foreignKey: "createdBy",
    as: "creator",
});

// User <-> Answer
User.hasMany(Answer, {
    foreignKey: "userId",
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
});
Answer.belongsTo(User, {
    foreignKey: "userId",
    as: "user",
});

// Room <-> Answer
Room.hasMany(Answer, {
    foreignKey: "roomId",
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
});
Answer.belongsTo(Room, {
    foreignKey: "roomId",
    as: "room",
});

// Question <-> Answer
Question.hasMany(Answer, {
    foreignKey: "questionId",
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
});
Answer.belongsTo(Question, {
    foreignKey: "questionId",
    as: "question",
});

// Room <-> Question
Room.hasMany(Question, {
    foreignKey: "roomId",
    onDelete: "CASCADE",
    onUpdate: "CASCADE",
});
Question.belongsTo(Room, {
    foreignKey: "roomId",
    as: "room",
});

export {
    sequelize,
    User,
    Room,
    Question,
    Answer,
};
