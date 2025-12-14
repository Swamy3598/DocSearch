const express = require("express");
require("dotenv").config();
const cors = require("cors");
const cookieParser = require("cookie-parser"); // ✅ IMPORTANT
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const docRoutes = require("./routes/docRoutes");
const chatRoutes = require("./routes/chatRoutes");

const app = express();

// ========== MIDDLEWARES ==========
app.use(express.json());
app.use(cookieParser());  // ✅ REQUIRED FOR req.cookies.token

// CORS setup (cookie support)
app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:3001"],
  credentials: true
}));

// ========== CONNECT TO DB ==========
connectDB();

// ========== ROUTES ==========
app.use("/api/auth", authRoutes);
app.use("/api/docs", docRoutes);
app.use("/api/chat", chatRoutes);

// ========== START SERVER ==========
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
