const express = require("express");
const Shop = require("../models/Shop");
const MenuItem = require("../models/MenuItem");
const { protect, vendorOnly } = require("../middleware/auth");

const router = express.Router();

// Sob dokan dekha (kacher dokan age dekhabe)
router.get("/", async (req, res) => {
  try {
    const shops = await Shop.find().sort({ distanceKm: 1, createdAt: -1 });
    res.json(shops);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Ekta dokaner menu dekha
router.get("/:shopId/menu", async (req, res) => {
  try {
    const items = await MenuItem.find({ shopId: req.params.shopId });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Notun dokan create kora (4 km er moddhe ₹30, 5-11 km hole ₹60)
router.post("/create", protect, vendorOnly, async (req, res) => {
  try {
    const {
      shopName,
      shopType,
      address,
      distanceKm,
      googleMapLink,
      deliveryCharge,
      deliveryTime,
      image,
    } = req.body;

    const dist = Number(distanceKm) || (shopType === "local_stall" ? 3 : 10);
    const autoDeliveryCharge = dist <= 4 ? 30 : 60;

    const shop = await Shop.create({
      ownerId: req.user.id,
      shopName,
      shopType,
      address,
      distanceKm: dist,
      googleMapLink: googleMapLink || "",
      deliveryCharge: deliveryCharge || autoDeliveryCharge,
      deliveryTime: dist <= 4 ? "20-25 mins" : "45-60 mins (Rider Slot)",
      image,
    });
    res.status(201).json(shop);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Dokane 1-ta menu item add kora (Vendor)
router.post("/:shopId/menu", protect, vendorOnly, async (req, res) => {
  try {
    const { name, price, category, isVeg, image } = req.body;
    const menuItem = await MenuItem.create({
      shopId: req.params.shopId,
      name,
      price,
      category,
      isVeg,
      image,
    });
    res.status(201).json(menuItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Ekshathe onek menu item add kora - Photo Scan / Template / Bulk Paste (Vendor)
router.post("/:shopId/menu/bulk", protect, vendorOnly, async (req, res) => {
  try {
    const { items } = req.body;
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Kono item pathano hoyni" });
    }
    const formattedItems = items.map((item) => ({
      shopId: req.params.shopId,
      name: item.name,
      price: Number(item.price),
      category: item.category || "General",
      isVeg: item.isVeg || false,
      inStock: true,
    }));
    const savedItems = await MenuItem.insertMany(formattedItems);
    res.status(201).json(savedItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Item stock toggle kora
router.patch(
  "/menu/:itemId/toggle-stock",
  protect,
  vendorOnly,
  async (req, res) => {
    try {
      const item = await MenuItem.findById(req.params.itemId);
      if (!item) return res.status(404).json({ message: "Item pawa jayni" });
      item.inStock = !item.inStock;
      await item.save();
      res.json(item);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },
);

// Dokan open/close toggle kora
router.patch("/:shopId/toggle-open", protect, vendorOnly, async (req, res) => {
  try {
    const shop = await Shop.findById(req.params.shopId);
    if (!shop) return res.status(404).json({ message: "Dokan pawa jayni" });
    shop.isOpen = !shop.isOpen;
    await shop.save();
    res.json(shop);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
