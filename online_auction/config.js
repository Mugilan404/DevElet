const path = require("path");
require("dotenv").config(); // add this at the top

const config = {
  port: process.env.PORT || 3000,

  db: {
    host: process.env.DB_HOST || "localhost",
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "", // must not be empty if your MySQL has password
    database: process.env.DB_NAME || "auctionhub"
  },

  uploadPath: path.join(__dirname, "../public/uploads"),

  sessionSecret: process.env.SESSION_SECRET || "supersecretkey"
};

module.exports = config;
