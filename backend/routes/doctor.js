const express = require("express");
const router = express.Router();
const Doctor = require("../models/Doctor");

// Add doctor
router.post("/add", async (req, res) => {
  try {
    const { name, department, email, availableTime } = req.body;

    const existingDoctor = await Doctor.findOne({ email });
    if (existingDoctor) {
      return res.json({ message: "Doctor already exists" });
    }

    const doctor = new Doctor({ name, department, email, availableTime });
    await doctor.save();

    res.json({ message: "Doctor added successfully", doctor });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all doctors
router.get("/", async (req, res) => {
  try {
    const doctors = await Doctor.find().sort({ createdAt: -1 });
    res.json(doctors);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete doctor
router.delete("/:id", async (req, res) => {
  try {
    await Doctor.findByIdAndDelete(req.params.id);
    res.json({ message: "Doctor deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;