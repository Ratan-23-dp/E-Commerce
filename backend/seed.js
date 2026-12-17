const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');
const Cart = require('./models/Cart');

dotenv.config();

const sampleProducts = [
  {
    name: 'Wireless Earbuds Pro',
    description:
      'Active noise-cancelling Bluetooth 5.3 earbuds with 30-hour charging case and crisp studio audio.',
    price: 1299,
    category: 'Audio',
    stock: 3,
    sku: 'SKU-0041',
    imageUrl:
      'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'USB-C Hub 7-in-1',
    description:
      'Aluminum multiport adapter with 4K HDMI, 100W PD charging, SD/TF card reader, and 3 USB 3.0 ports.',
    price: 899,
    category: 'Accessories',
    stock: 8,
    sku: 'SKU-0078',
    imageUrl:
      'https://images.unsplash.com/photo-1625723044792-44de16ccb4e9?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Ergonomic Laptop Stand',
    description:
      'Foldable anodized aluminum riser that elevates your laptop for comfortable posture and better airflow.',
    price: 749,
    category: 'Workspace',
    stock: 2,
    sku: 'SKU-0023',
    imageUrl:
      'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Braided HDMI Cable 2m',
    description:
      'Ultra-high-speed 4K@120Hz nylon-braided HDMI 2.1 cable with gold-plated connectors.',
    price: 399,
    category: 'Accessories',
    stock: 12,
    sku: 'SKU-0055',
    imageUrl:
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Adjustable Phone Stand',
    description:
      'Weighted matte desk stand compatible with all smartphones and mini tablets.',
    price: 349,
    category: 'Workspace',
    stock: 28,
    sku: 'SKU-0102',
    imageUrl:
      'https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Neoprene Laptop Sleeve 15"',
    description:
      'Water-resistant padded sleeve with plush microfiber lining and side accessory pocket.',
    price: 599,
    category: 'Bags & Sleeves',
    stock: 19,
    sku: 'SKU-0118',
    imageUrl:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Desk Mouse Pad XL',
    description:
      'Smooth micro-weave stitched desk mat with anti-slip rubber base for keyboard and mouse.',
    price: 249,
    category: 'Workspace',
    stock: 42,
    sku: 'SKU-0134',
    imageUrl:
      'https://images.unsplash.com/photo-1616763355548-1b606f439f86?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Mechanical Keyboard 75%',
    description:
      'Compact hot-swappable mechanical keyboard with tactile brown switches and warm white backlight.',
    price: 2499,
    category: 'Peripherals',
    stock: 14,
    sku: 'SKU-0190',
    imageUrl:
      'https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Studio Wireless Headphones',
    description:
      'Over-ear memory foam wireless headphones with 45-hour battery life and USB-C fast charging.',
    price: 2199,
    category: 'Audio',
    stock: 16,
    sku: 'SKU-0205',
    imageUrl:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
  },
  {
    name: 'Minimalist Desk Lamp',
    description:
      'Stepless dimming LED architect desk lamp with warm-to-cool color temperature control.',
    price: 1099,
    category: 'Workspace',
    stock: 22,
    sku: 'SKU-0211',
    imageUrl:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();

    await Promise.all([
      User.deleteMany(),
      Product.deleteMany(),
      Order.deleteMany(),
      Cart.deleteMany(),
    ]);

    const admin = await User.create({
      name: 'Ratan',
      email: 'admin@eazycart.com',
      password: 'Admin@123',
      role: 'admin',
    });

    const customer1 = await User.create({
      name: 'Priya Sharma',
      email: 'priya@example.com',
      password: 'Customer@123',
      role: 'customer',
    });

    const customer2 = await User.create({
      name: 'Rahul Verma',
      email: 'rahul@example.com',
      password: 'Customer@123',
      role: 'customer',
    });

    const products = await Product.insertMany(sampleProducts);

    await Order.insertMany([
      {
        orderNumber: '#1084',
        customer: customer1._id,
        items: [
          {
            product: products[0]._id,
            name: products[0].name,
            price: products[0].price,
            quantity: 1,
            imageUrl: products[0].imageUrl,
          },
        ],
        totalAmount: products[0].price,
        status: 'Pending',
        shippingAddress: {
          fullName: 'Priya Sharma',
          address: '42 MG Road',
          city: 'Bengaluru',
          phone: '9876543210',
        },
      },
      {
        orderNumber: '#1083',
        customer: customer2._id,
        items: [
          {
            product: products[4]._id,
            name: products[4].name,
            price: products[4].price,
            quantity: 1,
            imageUrl: products[4].imageUrl,
          },
        ],
        totalAmount: products[4].price,
        status: 'Shipped',
        shippingAddress: {
          fullName: 'Rahul Verma',
          address: '15 Park Street',
          city: 'Kolkata',
          phone: '9812345678',
        },
      },
      {
        orderNumber: '#1082',
        customer: customer1._id,
        items: [
          {
            product: products[1]._id,
            name: products[1].name,
            price: products[1].price,
            quantity: 1,
            imageUrl: products[1].imageUrl,
          },
        ],
        totalAmount: products[1].price,
        status: 'Delivered',
        shippingAddress: {
          fullName: 'Priya Sharma',
          address: '42 MG Road',
          city: 'Bengaluru',
          phone: '9876543210',
        },
      },
    ]);

    console.log('Seeded database successfully!');
    console.log(`Admin login:    ${admin.email} / Admin@123`);
    console.log(`Customer login: ${customer1.email} / Customer@123`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
