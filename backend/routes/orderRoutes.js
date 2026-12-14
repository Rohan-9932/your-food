const express = require("express");
const Order = require("../models/Order");
const { protect, vendorOnly } = require("../middleware/auth");

const router = express.Router();

// 1. Customer Notun Order Place Korbe
router.post("/", protect, async (req, res) => {
  try {
    const {
      shopId,
      items,
      foodTotal,
      deliveryFee,
      grandTotal,
      deliveryAddress,
      customerPhone,
    } = req.body;

    const order = await Order.create({
      customerId: req.user.id,
      shopId,
      items,
      foodTotal,
      deliveryFee,
      grandTotal,
      deliveryAddress,
      customerPhone,
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 2. Customer Nijer Sob Order Dekhbe
router.get("/my-orders", protect, async (req, res) => {
  try {
    const orders = await Order.find({ customerId: req.user.id })
      .populate("shopId", "shopName shopType")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 3. Vendor / Admin Dokaner Order Dekhbe
router.get("/shop/:shopId", protect, vendorOnly, async (req, res) => {
  try {
    const orders = await Order.find({ shopId: req.params.shopId })
      .populate("customerId", "name phone")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 4. Vendor / Admin Order Status Update Korbe (Accepted -> Preparing -> Out for Delivery -> Delivered)
router.patch("/:orderId/status", protect, vendorOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.orderId,
      { status },
      { new: true },
    );
    if (!order) return res.status(404).json({ message: "Order pawa jayni" });
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
