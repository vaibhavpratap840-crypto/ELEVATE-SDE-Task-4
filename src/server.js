require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const { initDatabase } = require("./config/db");
const publicRoutes = require("./routes/publicRoutes");
const adminRoutes = require("./routes/adminRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// API routes
app.use("/api", publicRoutes);
app.use("/api/admin", adminRoutes);

// Serve static frontend files from /public
const publicDir = path.join(__dirname, "../public");
app.use(express.static(publicDir));

// API 404 fallback
app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API endpoint not found",
  });
});

initDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`CredVault Full Stack App running at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Database initialization failed:", err);
    process.exit(1);
  });
