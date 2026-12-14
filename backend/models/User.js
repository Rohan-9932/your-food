const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    phone: { type: String, required: true, unique: true },
    email: { type: String, default: "" },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ["customer", "vendor", "rider"],
      default: "customer",
    },
    address: { type: String, default: "" },
    landmark: { type: String, default: "" },
    liveLocation: { type: String, default: "" },
    isOnline: { type: Boolean, default: true },
    vehicleInfo: { type: String, default: "" },
    totalEarnings: { type: Number, default: 0 },
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
