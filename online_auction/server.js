const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");
const config = require("./config");
const { initDatabase } = require("./db/db");

const app = express();

// ===== Middleware =====
app.use(cors());
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());

app.use(
  session({
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
  })
);

// ===== Static Files =====
app.use(express.static(path.join(__dirname, "views")));
app.use(express.static(path.join(__dirname, "public")));
// Serve images from the public/images directory
app.use("/images", express.static(path.join(__dirname, "public", "images")));
// ===== Routes =====
app.use("/users", require("./routes/userRoutes"));
app.use("/items", require("./routes/itemRoutes"));
app.use("/bids", require("./routes/bidRoutes"));

// ===== Root Route =====
app.get("/", (req, res) => {
  res.send(path.join(__dirname, "views", "index.html"));
});
// Start the server
app.listen(config.port, () => {
  console.log(`🚀 Server is running at http://localhost:${config.port}`);
});
// ===== Initialize DB and Start Server =====
initDatabase()
  .then(() => console.log("✅ Database connected successfully."))
  .catch(err => console.error("❌ Database connection failed:", err.message));
