const mongoose = require("mongoose");

const availabilitySchema = new mongoose.Schema({
  doctorName: String,
  doctorEmail: String,
  date: String,
  startTime: String,
  endTime: String,
  slotDuration: String
}, { timestamps: true });

module.exports = mongoose.model("Availability", availabilitySchema);