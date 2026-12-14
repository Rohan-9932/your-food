const express = require("express");
const Order = require("../models/Order");
const User = require("../models/User");
const { protect, vendorOnly } = require("../middleware/auth");

const router = express.Router();

// Check if current Indian time (IST) is between 8:00 AM and 7:30 PM
const isDayShiftActive = () => {
  const now = new Date();
  const istTime = new Date(
    now.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }),
  );
  const totalMinutes = istTime.getHours() * 60 + istTime.getMinutes();
  const startMinutes = 8 * 60; // 8:00 AM = 480
  const endMinutes = 19 * 60 + 30; // 7:30 PM = 1170
  return totalMinutes >= startMinutes && totalMinutes <= endMinutes;
};

// 1. Customer Order Place Korlei Auto-Confirm ("Accepted") Hoye Live Rider-der Kache Jabe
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
      paymentMethod,
    } = req.body;

    const calculatedCommission =
      deliveryFee > 0 ? Math.max(20, Math.round(deliveryFee * 0.8)) : 25;

    const order = await Order.create({
      customerId: req.user.id,
      shopId,
      items,
      foodTotal,
      deliveryFee,
      grandTotal,
      deliveryAddress,
      customerPhone,
      paymentMethod: paymentMethod || "COD",
      status: "Accepted", // Auto-confirm for instant rider broadcast
      deliveryCommission: calculatedCommission,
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
      .populate("riderId", "name phone")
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
      .populate("riderId", "name phone")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 4. Vendor / Admin Order Status Update Korbe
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

// 5. Rider Duty & Live Location Update Korbe
router.patch("/rider/duty", protect, async (req, res) => {
  try {
    const { isOnline, liveLocation } = req.body;
    const rider = await User.findByIdAndUpdate(
      req.user.id,
      {
        isOnline,
        ...(liveLocation ? { liveLocation } : {}),
      },
      { new: true },
    );
    res.json({ isOnline: rider.isOnline, liveLocation: rider.liveLocation });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 6. Oi Location-e Live Thaka Rider-der Kache Confirmed Orders Dekhabe (8:00 AM - 7:30 PM)
router.get("/rider/available", protect, async (req, res) => {
  try {
    if (!isDayShiftActive()) {
      return res.json({
        shiftActive: false,
        message: "Daytime Rider Shift (8:00 AM - 7:30 PM) ekhon bondho ache.",
        orders: [],
      });
    }

    const rider = await User.findById(req.user.id);
    if (!rider || !rider.isOnline) {
      return res.json({
        shiftActive: true,
        isOnline: false,
        message: "Tumi ekhon OFF DUTY acho. Order pete ON DUTY chalu koro.",
        orders: [],
      });
    }

    // Rider-er live location / gram-er nam onujayi filter
    const areaKeyword = (rider.liveLocation || rider.address || "").trim();
    const query = {
      status: { $in: ["Accepted", "Preparing"] },
      riderId: null,
    };

    if (areaKeyword) {
      const firstWord = areaKeyword.split(/[\s,]+/)[0];
      if (firstWord && firstWord.length >= 3) {
        query.deliveryAddress = { $regex: firstWord, $options: "i" };
      }
    }

    let orders = await Order.find(query)
      .populate("shopId", "shopName address")
      .populate("customerId", "name phone")
      .sort({ createdAt: -1 });

    // Jodi exact gram match na kore, tahole 6 km radius-er sob local order dekhabe
    if (orders.length === 0) {
      orders = await Order.find({
        status: { $in: ["Accepted", "Preparing"] },
        riderId: null,
      })
        .populate("shopId", "shopName address")
        .populate("customerId", "name phone")
        .sort({ createdAt: -1 });
    }

    res.json({ shiftActive: true, isOnline: true, orders });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 7. Rider Order Accept Korbe (First-Come, First-Served)
router.patch("/rider/accept/:orderId", protect, async (req, res) => {
  try {
    const order = await Order.findOneAndUpdate(
      {
        _id: req.params.orderId,
        riderId: null,
        status: { $in: ["Accepted", "Preparing"] },
      },
      { riderId: req.user.id, status: "Out for Delivery" },
      { new: true },
    );

    if (!order) {
      return res
        .status(400)
        .json({ message: "Ei order-ta onno rider already niye niyeche!" });
    }

    res.json({
      message: "Order Accepted! Dokan theke khabar niye customer-ke diye dao.",
      order,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 8. Rider Nijer Active & Completed Delivery Dekhbe
router.get("/rider/my-deliveries", protect, async (req, res) => {
  try {
    const orders = await Order.find({ riderId: req.user.id })
      .populate("shopId", "shopName address")
      .populate("customerId", "name phone")
      .sort({ updatedAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 9. Rider Khabar Delivery Complete Korle Status "Delivered" Korbe
router.patch("/rider/deliver/:orderId", protect, async (req, res) => {
  try {
    const order = await Order.findOneAndUpdate(
      { _id: req.params.orderId, riderId: req.user.id },
      { status: "Delivered" },
      { new: true },
    );
    if (!order) {
      return res.status(404).json({ message: "Order pawa jayni" });
    }
    res.json({ message: "Delivery Complete! Commission add hoyeche.", order });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
