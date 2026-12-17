const express = require('express');
const mongoose = require('mongoose');
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, adminOnly);

// GET /api/admin/stats — Dashboard KPIs, recent orders, and inventory alerts
router.get('/stats', async (req, res) => {
  try {
    const [allOrders, activeProducts, lowStockProducts] = await Promise.all([
      Order.find().populate('customer', 'name email').sort({ createdAt: -1 }),
      Product.countDocuments(),
      Product.find({ stock: { $lte: 15 } }).sort({ stock: 1 }).limit(8),
    ]);

    const totalRevenue = allOrders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const pendingOrders = allOrders.filter((o) => o.status === 'Pending').length;

    const inventoryAlerts = lowStockProducts.map((p) => ({
      _id: p._id,
      name: p.name,
      sku: p.sku,
      stock: p.stock,
      level: p.stock <= 5 ? 'Low' : 'Medium',
    }));

    res.json({
      stats: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        totalOrders: allOrders.length,
        activeProducts,
        pendingOrders,
      },
      recentOrders: allOrders.slice(0, 6),
      inventoryAlerts,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load dashboard stats', error: error.message });
  }
});

// GET /api/admin/customers — List all registered customers with order summary
router.get('/customers', async (req, res) => {
  try {
    const customers = await User.find({ role: 'customer' })
      .select('-password')
      .sort({ createdAt: -1 });

    const orders = await Order.find().select('customer totalAmount status');

    const enriched = customers.map((c) => {
      const custOrders = orders.filter((o) => o.customer.toString() === c._id.toString());
      const totalSpent = custOrders
        .filter((o) => o.status !== 'Cancelled')
        .reduce((sum, o) => sum + o.totalAmount, 0);

      return {
        _id: c._id,
        name: c.name,
        email: c.email,
        createdAt: c.createdAt,
        orderCount: custOrders.length,
        totalSpent: Math.round(totalSpent * 100) / 100,
      };
    });

    res.json({ customers: enriched });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load customers', error: error.message });
  }
});

// DELETE /api/admin/customers/:id — Remove a customer account (Admin CRUD)
router.delete('/customers/:id', async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid customer ID' });
    }
    const customer = await User.findOneAndDelete({ _id: req.params.id, role: 'customer' });
    if (!customer) {
      return res.status(404).json({ message: 'Customer not found' });
    }
    res.json({ message: 'Customer removed successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to remove customer', error: error.message });
  }
});

module.exports = router;
