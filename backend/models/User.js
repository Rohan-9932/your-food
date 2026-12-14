const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String, default: "" },
    role: {
      type: String,
      enum: ["customer", "vendor", "rider"],
      default: "customer",
    },
    isOnline: { type: Boolean, default: false },
    vehicleInfo: { type: String, default: "" },
    totalEarnings: { type: Number, default: 0 },
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
