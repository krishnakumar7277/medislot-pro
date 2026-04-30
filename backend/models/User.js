const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: String,
  email: {
    type: String,
    unique: true,
  },
  phone: String,
  password: String,
  role: {
    type: String,
    enum: ["Patient", "Doctor", "Admin"],
    default: "Patient",
  },
});

module.exports = mongoose.model("User", userSchema);