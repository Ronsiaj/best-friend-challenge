import { Sequelize } from "sequelize";

const sequelize = new Sequelize("best_friend_challenge", "root", "", {
    host: "localhost",
    dialect: "mysql",
});

export default sequelize;