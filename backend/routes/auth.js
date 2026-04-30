const express = require("express");
const router = express.Router();
const User = require("../models/User");
const Doctor = require("../models/Doctor");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { name, email, phone, password, role } = req.body;

    if (role === "Admin") {
      return res.json({ message: "Admin registration is not allowed from public form" });
    }

    if (role === "Doctor") {
      const approvedDoctor = await Doctor.findOne({ email });
      if (!approvedDoctor) {
        return res.json({ message: "Doctor is not approved by admin. Please contact admin." });
      }
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) return res.json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({ name, email, phone, password: hashedPassword, role });
    await user.save();

    res.json({ message: "Registration successful" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (role === "Doctor") {
      const approvedDoctor = await Doctor.findOne({ email });
      if (!approvedDoctor) return res.json({ message: "Doctor is not approved by admin" });
    }

    const user = await User.findOne({ email, role });
    if (!user) return res.json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.json({ message: "Invalid password" });

    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET);

    res.json({ message: "Login successful", token, user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// FORGOT PASSWORD - CHECK USER
router.post("/forgot-password", async (req, res) => {
  try {
    const { email, role } = req.body;

    const user = await User.findOne({ email, role });

    if (!user) {
      return res.json({ message: "User not found with this role" });
    }

    res.json({
      message: "User verified. You can reset password now.",
      email: user.email,
      role: user.role
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// RESET PASSWORD
router.post("/reset-password", async (req, res) => {
  try {
    const { email, role, newPassword } = req.body;

    const user = await User.findOne({ email, role });

    if (!user) {
      return res.json({ message: "User not found" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;
    await user.save();

    res.json({ message: "Password reset successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;