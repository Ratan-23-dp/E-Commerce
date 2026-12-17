const express = require('express');
const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const { protect, customerOnly } = require('../middleware/authMiddleware');

const router = express.Router();

/**
 * Populates product details and calculates totalAmount & totalItems on the server.
 */
const buildCartResponse = async (cart) => {
  await cart.populate('items.product');

  // Drop items whose underlying product was deleted by an admin
  const validItems = cart.items.filter((item) => item.product !== null);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems.map((item) => ({
      product: item.product._id,
      quantity: item.quantity,
    }));
    await cart.save();
    await cart.populate('items.product');
  }

  let totalAmount = 0;
  let totalItems = 0;

  const formattedItems = cart.items.map((item) => {
    const subtotal = item.product.price * item.quantity;
    totalAmount += subtotal;
    totalItems += item.quantity;
    return {
      product: item.product,
      quantity: item.quantity,
      subtotal,
    };
  });

  return {
    items: formattedItems,
    totalItems,
    totalAmount: Math.round(totalAmount * 100) / 100,
  };
};

// All cart routes require a logged-in customer
router.use(protect, customerOnly);

// GET /api/cart — View customer's cart with server-calculated total
router.get('/', async (req, res) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }
    const data = await buildCartResponse(cart);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Failed to load cart', error: error.message });
  }
});

// POST /api/cart — Add product to cart
router.post('/', async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const qty = Number(quantity);

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }
    if (!Number.isInteger(qty) || qty < 1) {
      return res.status(400).json({ message: 'Quantity must be a positive integer' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    if (product.stock < 1) {
      return res.status(400).json({ message: 'This product is currently out of stock' });
    }

    let cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      cart = new Cart({ user: req.user._id, items: [] });
    }

    const existingIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    const newQuantity =
      existingIndex > -1 ? cart.items[existingIndex].quantity + qty : qty;

    if (newQuantity > product.stock) {
      return res.status(400).json({
        message: `Only ${product.stock} unit(s) of "${product.name}" available in stock`,
      });
    }

    if (existingIndex > -1) {
      cart.items[existingIndex].quantity = newQuantity;
    } else {
      cart.items.push({ product: productId, quantity: newQuantity });
    }

    await cart.save();
    const data = await buildCartResponse(cart);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Failed to add item to cart', error: error.message });
  }
});

// Shared handler for updating item quantity in cart
const updateCartQuantity = async (req, res) => {
  try {
    const { productId } = req.params;
    const qty = Number(req.body.quantity);

    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ message: 'Invalid product ID' });
    }
    if (Number.isNaN(qty)) {
      return res.status(400).json({ message: 'Valid quantity is required' });
    }

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    if (qty <= 0) {
      cart.items = cart.items.filter((item) => item.product.toString() !== productId);
      await cart.save();
      const data = await buildCartResponse(cart);
      return res.json(data);
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    if (qty > product.stock) {
      return res.status(400).json({
        message: `Only ${product.stock} unit(s) of "${product.name}" available in stock`,
      });
    }

    const item = cart.items.find((i) => i.product.toString() === productId);
    if (!item) {
      return res.status(404).json({ message: 'Item not found in cart' });
    }

    item.quantity = qty;
    await cart.save();
    const data = await buildCartResponse(cart);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update cart', error: error.message });
  }
};

// PUT & PATCH /api/cart/:productId — Change product quantity
router.put('/:productId', updateCartQuantity);
router.patch('/:productId', updateCartQuantity);

// DELETE /api/cart/:productId — Remove an item from cart
router.delete('/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      return res.status(404).json({ message: 'Cart not found' });
    }

    cart.items = cart.items.filter((item) => item.product.toString() !== productId);
    await cart.save();
    const data = await buildCartResponse(cart);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: 'Failed to remove item from cart', error: error.message });
  }
});

// DELETE /api/cart — Clear cart
router.delete('/', async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (cart) {
      cart.items = [];
      await cart.save();
    }
    res.json({ items: [], totalItems: 0, totalAmount: 0 });
  } catch (error) {
    res.status(500).json({ message: 'Failed to clear cart', error: error.message });
  }
});

module.exports = router;
