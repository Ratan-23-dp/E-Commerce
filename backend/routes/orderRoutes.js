const express = require('express');
const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { protect, adminOnly, customerOnly } = require('../middleware/authMiddleware');

const router = express.Router();
const ALLOWED_STATUSES = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

// POST /api/orders — Place an order from the customer's cart
router.post('/', protect, customerOnly, async (req, res) => {
  const decrementedItems = [];

  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate('items.product');

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: 'Cannot place order with an empty cart' });
    }

    // 1. Verify all products exist and have enough stock
    for (const item of cart.items) {
      if (!item.product) {
        return res.status(400).json({
          message: 'One of the products in your cart is no longer available',
        });
      }
      if (item.product.stock < item.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for "${item.product.name}". Available: ${item.product.stock}`,
        });
      }
    }

    // 2. Atomically reduce inventory for each item (rolls back if a concurrent order grabs stock)
    for (const item of cart.items) {
      const updated = await Product.findOneAndUpdate(
        { _id: item.product._id, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );

      if (!updated) {
        // Roll back already-decremented items in this request
        for (const prev of decrementedItems) {
          await Product.findByIdAndUpdate(prev.productId, { $inc: { stock: prev.quantity } });
        }
        return res.status(400).json({
          message: `Insufficient stock for "${item.product.name}". Please refresh your cart.`,
        });
      }

      decrementedItems.push({ productId: item.product._id, quantity: item.quantity });
    }

    // 3. Calculate total amount on the server using current DB product prices
    let totalAmount = 0;
    const orderItems = cart.items.map((item) => {
      totalAmount += item.product.price * item.quantity;
      return {
        product: item.product._id,
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        imageUrl: item.product.imageUrl,
      };
    });

    const { shippingAddress = {} } = req.body;

    // 4. Create the order and clear the cart
    const order = await Order.create({
      customer: req.user._id,
      items: orderItems,
      totalAmount: Math.round(totalAmount * 100) / 100,
      status: 'Pending',
      shippingAddress: {
        fullName: shippingAddress.fullName || req.user.name,
        address: shippingAddress.address || '',
        city: shippingAddress.city || '',
        phone: shippingAddress.phone || '',
      },
    });

    cart.items = [];
    await cart.save();

    res.status(201).json({ order, message: 'Order placed successfully' });
  } catch (error) {
    // Roll back stock decrements if saving the order failed
    for (const prev of decrementedItems) {
      await Product.findByIdAndUpdate(prev.productId, { $inc: { stock: prev.quantity } });
    }
    res.status(500).json({ message: 'Failed to place order', error: error.message });
  }
});

// GET /api/orders/my-orders — Customer views their own orders
router.get('/my-orders', protect, customerOnly, async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load orders', error: error.message });
  }
});

// GET /api/orders — Admin views all orders
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status;
    }

    const orders = await Order.find(filter)
      .populate('customer', 'name email')
      .sort({ createdAt: -1 });

    res.json({ orders });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load orders', error: error.message });
  }
});

// PATCH /api/orders/:id/status — Admin updates order status
router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid order ID' });
    }

    const { status } = req.body;
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}`,
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('customer', 'name email');

    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({ order, message: `Order status updated to ${status}` });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update order status', error: error.message });
  }
});

// DELETE /api/orders/:id — Admin deletes an order
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid order ID' });
    }

    const order = await Order.findByIdAndDelete(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    res.json({ message: 'Order deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete order', error: error.message });
  }
});

module.exports = router;
