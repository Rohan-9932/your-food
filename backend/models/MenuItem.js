const mongoose = require("mongoose");

const menuItemSchema = new mongoose.Schema(
  {
    shopId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shop",
      required: true,
    },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    isVeg: { type: Boolean, default: false },
    inStock: { type: Boolean, default: true },
    image: { type: String, default: "" },
  },
  { timestamps: true },
);

module.exports = mongoose.model("MenuItem", menuItemSchema);
