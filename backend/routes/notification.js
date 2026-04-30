const express = require("express");
const router = express.Router();
const Notification = require("../models/Notification");

// Add notification
router.post("/add", async (req, res) => {
  try {
    const notification = new Notification(req.body);
    await notification.save();

    res.json({ message: "Notification added" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get notifications by email
router.get("/:email", async (req, res) => {
  try {
    const data = await Notification.find({ email: req.params.email }).sort({ createdAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;