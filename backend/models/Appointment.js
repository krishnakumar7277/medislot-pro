const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
  patientName: String,
  patientEmail: String,
  department: String,
  doctor: String,
  doctorEmail: String,
  date: String,
  time: String,
  priority: {
    type: String,
    enum: ["Normal", "Emergency"],
    default: "Normal",
  },
  status: {
    type: String,
    default: "Confirmed",
  },
}, { timestamps: true });

module.exports = mongoose.model("Appointment", appointmentSchema);