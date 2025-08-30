const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());

const ADMIN_EMAIL = "admin12@gmail.com";
const ADMIN_PASSWORD = "admin123";

// ✅ Main POST route
app.post("/admin-login", (req, res) => {
  const { email, password } = req.body;

  if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
    return res.json({ success: true, admin: { email } });
  }

  res.status(401).json({ success: false, message: "Invalid credentials" });
});

// ✅ Root test route
app.get("/", (req, res) => {
  res.send("✅ Admin Login Server is Running");
});

app.listen(PORT, () => {
  console.log(`✅ Backend running at http://localhost:${PORT}`);
});
import { Navigate, Route, Routes } from "react-router-dom";