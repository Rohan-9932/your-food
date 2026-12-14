const mongoose = require("mongoose");

const shopSchema = new mongoose.Schema(
  {
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    shopName: { type: String, required: true },
    shopType: {
      type: String,
      enum: ["local_stall", "6km_restaurant", "10km_restaurant"],
      required: true,
    },
    address: { type: String, required: true },
    distanceKm: { type: Number, default: 3 },
    googleMapLink: { type: String, default: "" },
    deliveryCharge: { type: Number, required: true },
    deliveryTime: { type: String, default: "25-30 mins" },
    isOpen: { type: Boolean, default: true },
    image: { type: String, default: "" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Shop", shopSchema);
