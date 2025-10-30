const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// Hardcoded user for simplicity
const user = {
  id: 1,
  username: "admin",
  password: "$2a$10$FRWz7z7ykg0xuQI7yqkSeuyqisq4yukw7i4JZJ.dIcxLznbWdVl7e" // hashed password for "password123"
};

const JWT_SECRET = "mysecretkey123"; // store in .env for real projects ✅

// Middleware to verify JWT
function verifyToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer <token>

  if (!token) {
    return res.status(401).json({ message: "No token provided!" });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ message: "Invalid token!" });
    req.user = decoded;
    next();
  });
}

// Login Route (Public)
app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  if (username !== user.username) {
    return res.status(404).json({ message: "User not found!" });
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    return res.status(401).json({ message: "Invalid password!" });
  }

  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, {
    expiresIn: "1h"
  });

  res.json({ message: "Login success!", token });
});

// ✅ Protected Route
app.get("/dashboard", verifyToken, (req, res) => {
  res.json({
    message: "Welcome to protected Dashboard!",
    user: req.user
  });
});

// Default Route
app.get("/", (req, res) => {
  res.send("JWT Authentication Server Running ✅");
});

app.listen(5000, () => {
  console.log("Server listening on http://localhost:5000");
});

