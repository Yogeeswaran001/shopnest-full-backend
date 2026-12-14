const express = require("express");
const router = express.Router();

const {
  createOrder,
  getMyOrders,
  updateOrderStatus
} = require("../controllers/orderController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

// Logged-in user
router.post("/", protect, createOrder);
router.get("/my", protect, getMyOrders);

// Admin only
router.put("/:id/status", protect, adminOnly, updateOrderStatus);

module.exports = router;