const express = require("express");
const cors = require("cors");
const path = require("path");
const dotenv = require("dotenv");
const authRoutes = require("./routes/authRoutes");
const inventoryRoutes = require("./routes/inventoryRoutes");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// 👉 Serve static files from the 'frontend' folder
app.use(express.static(path.join(__dirname, "../frontend")));

// 👉 Default route to serve index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/inventory", inventoryRoutes);

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
