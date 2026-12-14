const Order = require("../models/Order");
const asyncHandler = require("../middleware/asyncHandler");

// CREATE ORDER
const createOrder = asyncHandler(async (req, res) => {
  const { items } = req.body;

  if (!Array.isArray(items) || items.length === 0) {
    res.status(400);
    throw new Error("Order must contain at least one item");
  }

  let totalAmount = 0;

  const validatedItems = items.map((item) => {
    const quantity = Number(item.quantity);
    const price = Number(item.price);

    if (
      !item.name ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      res.status(400);
      throw new Error("Invalid order item details");
    }

    totalAmount += quantity * price;

    return {
      name: item.name,
      quantity,
      price
    };
  });

  const order = await Order.create({
    userId: req.user._id,
    items: validatedItems,
    totalAmount
  });

  res.status(201).json({
    success: true,
    message: "Order created successfully",
    order
  });
});

// GET LOGGED-IN USER ORDERS
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({
    userId: req.user._id
  })
    .populate("userId", "name email")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: orders.length,
    orders
  });
});

// UPDATE ORDER STATUS - ADMIN ONLY
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const allowedStatuses = ["pending", "shipped", "delivered"];

  if (!allowedStatuses.includes(status)) {
    res.status(400);
    throw new Error("Status must be pending, shipped or delivered");
  }

  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status },
    {
      new: true,
      runValidators: true
    }
  ).populate("userId", "name email");

  if (!order) {
    res.status(404);
    throw new Error("Order not found");
  }

  res.status(200).json({
    success: true,
    message: "Order status updated successfully",
    order
  });
});

module.exports = {
  createOrder,
  getMyOrders,
  updateOrderStatus
};