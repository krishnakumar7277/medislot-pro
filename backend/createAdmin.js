const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User");

async function createAdmin() {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const existingAdmin = await User.findOne({ role: "Admin" });

    if (existingAdmin) {
      console.log("Admin already exists");
      process.exit();
    }

    const hashedPassword = await bcrypt.hash("admin123", 10);

    const admin = new User({
      name: "System Admin",
      email: "admin@medislot.com",
      phone: "9999999999",
      password: hashedPassword,
      role: "Admin"
    });

    await admin.save();

    console.log("Admin created successfully");
    console.log("Email: admin@medislot.com");
    console.log("Password: admin123");

    process.exit();

  } catch (error) {
    console.log(error.message);
    process.exit();
  }
}

createAdmin();