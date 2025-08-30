const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  surname: String,
  email: { type: String, required: true, unique: true }, // ✅ prevent duplicate emails
  password: String,
  avatar: String,
  otp: String,
  otpExpires: Date
});

module.exports = mongoose.model("User", userSchema);
