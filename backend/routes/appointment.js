const express = require("express");
const router = express.Router();
const Appointment = require("../models/Appointment");
const Notification = require("../models/Notification");

// Book appointment with slot clash check
router.post("/book", async (req, res) => {
  try {
    const { doctorEmail, date, time } = req.body;

    const alreadyBooked = await Appointment.findOne({
      doctorEmail,
      date,
      time,
      status: { $ne: "Cancelled" }
    });

    if (alreadyBooked) {
      return res.json({
        message: "This slot is already booked. Please choose another slot."
      });
    }

    const appointment = new Appointment(req.body);
    await appointment.save();

    await Notification.create({
      email: appointment.patientEmail,
      message: `Your appointment with ${appointment.doctor} has been booked for ${appointment.date} at ${appointment.time}.`
    });

    res.json({
      message: "Appointment booked successfully",
      appointment
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all appointments
router.get("/", async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({
      priority: -1,
      createdAt: -1
    });

    res.json(appointments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update appointment status
router.put("/status/:id", async (req, res) => {
  try {
    const { status } = req.body;

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (appointment && appointment.patientEmail) {
      await Notification.create({
        email: appointment.patientEmail,
        message: `Your appointment with ${appointment.doctor} is now ${status}.`
      });
    }

    res.json({
      message: `Appointment marked as ${status}`,
      appointment
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Cancel appointment
router.put("/cancel/:id", async (req, res) => {
  try {
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status: "Cancelled" },
      { new: true }
    );

    if (appointment && appointment.patientEmail) {
      await Notification.create({
        email: appointment.patientEmail,
        message: `Your appointment with ${appointment.doctor} has been cancelled.`
      });
    }

    res.json({
      message: "Appointment cancelled successfully",
      appointment
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;