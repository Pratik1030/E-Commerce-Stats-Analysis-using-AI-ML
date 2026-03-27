const mongoose = require('mongoose');
const { 
  CartAddEvent, 
  CartRemoveEvent, 
  PurchaseEvent 
} = require('../src/models/Analytics');

const connectDatabase = require('../config/database');

const products = [
  { id: 'prod_laptop_001', name: 'MacBook Pro 16-inch', price: 2399.00 },
  { id: 'prod_laptop_002', name: 'Dell XPS 13', price: 1299.00 },
  { id: 'prod_laptop_003', name: 'ThinkPad X1 Carbon', price: 1599.00 },
  { id: 'prod_phone_001', name: 'iPhone 15 Pro', price: 1199.00 },
  { id: 'prod_phone_002', name: 'Samsung Galaxy S24', price: 899.00 },
  { id: 'prod_phone_003', name: 'Google Pixel 8', price: 699.00 },
  { id: 'prod_headphones_001', name: 'Sony WH-1000XM5', price: 399.00 },
  { id: 'prod_headphones_002', name: 'Apple AirPods Pro', price: 249.00 },
  { id: 'prod_headphones_003', name: 'Bose QuietComfort', price: 329.00 },
  { id: 'prod_mouse_001', name: 'Logitech MX Master 3', price: 99.99 },
  { id: 'prod_mouse_002', name: 'Apple Magic Mouse', price: 79.00 },
  { id: 'prod_keyboard_001', name: 'Logitech MX Keys', price: 109.99 },
  { id: 'prod_monitor_001', name: 'Dell UltraSharp 27"', price: 549.00 },
  { id: 'prod_monitor_002', name: 'LG 4K Monitor 32"', price: 699.00 },
  { id: 'prod_case_001', name: 'iPhone Case', price: 29.99 },
  { id: 'prod_case_002', name: 'Samsung Case', price: 24.99 },
  { id: 'prod_charger_001', name: 'USB-C Fast Charger', price: 49.99 },
  { id: 'prod_cable_001', name: 'Lightning Cable', price: 19.99 },
  { id: 'prod_stand_001', name: 'Laptop Stand', price: 59.99 },
  { id: 'prod_webcam_001', name: 'Logitech C920', price: 79.99 }
];

const generateUsers = (count) => {
  const users = [];
  for (let i = 1; i <= count; i++) {
    users.push(`user_${String(i).padStart(3, '0')}`);
  }
  return users;
};

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomChoice = (arr) => arr[Math.floor(Math.random() * arr.length)];

const getSeasonalMultiplier = (month) => {
  const seasonality = {
    1: 2.0,
    2: 0.8,
    3: 0.9,
    4: 1.0,
    5: 0.7,
    6: 0.6,
    7: 0.7,
    8: 0.9,
    9: 1.1,
    10: 2.5,
    11: 3.0,
    12: 2.2
  };
  return seasonality[month] || 1.0;
};

const getSeasonalDate = () => {
  const now = new Date();
  const twoYearsAgo = new Date(now.getTime() - (730 * 24 * 60 * 60 * 1000));
  const randomTime = twoYearsAgo.getTime() + 
    Math.random() * (now.getTime() - twoYearsAgo.getTime());
  const date = new Date(randomTime);
  const month = date.getMonth() + 1;
  const multiplier = getSeasonalMultiplier(month);
  if (Math.random() < multiplier / 3.0) {
    return date;
  }
  return getSeasonalDate();
};

const getWeightedProduct = () => {
  const weights = [0.15, 0.12, 0.10, 0.12, 0.10, 0.08, 0.10, 0.08, 0.06, 0.03, 0.02, 0.02, 0.01, 0.01];
  const random = Math.random();
  let cumulative = 0;
  for (let i = 0; i < weights.length && i < products.length; i++) {
    cumulative += weights[i];
    if (random <= cumulative) {
      return products[i];
    }
  }
  return products[0];
};

const getUserWithChurnPattern = (users, date) => {
  const user = randomChoice(users);
  const userNum = parseInt(user.split('_')[1]);

  // Users 1-60 are loyal — buy throughout (30% of 200)
  if (userNum <= 60) return user;

  // Users 61-120 are at risk — stopped buying 30-60 days ago (30% of 200)
  if (userNum <= 120) {
    const daysSinceNow = (new Date() - date) / (1000 * 60 * 60 * 24);
    if (daysSinceNow < 30) return null;
  }

  // Users 121-200 are churned — only bought more than 6 months ago (40% of 200)
  if (userNum <= 200) {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    if (date > sixMonthsAgo) return null;
  }

  return user;
};

const generateCartAddEvents = async (count, users) => {
  console.log(`🛒 Generating ${count} cart add events over 2 years...`);
  const events = [];
  let attempts = 0;
  while (events.length < count && attempts < count * 3) {
    attempts++;
    const product = getWeightedProduct();
    const date = getSeasonalDate();
    const user = getUserWithChurnPattern(users, date) || randomChoice(users);
    const quantity = randomInt(1, 3);
    events.push({
      userId: user,
      productId: product.id,
      productName: product.name,
      price: product.price,
      quantity: quantity,
      timestamp: date
    });
  }
  await CartAddEvent.insertMany(events);
  console.log(`✅ Created ${events.length} cart add events`);
};

const generateCartRemoveEvents = async (count, users) => {
  console.log(`🗑️ Generating ${count} cart remove events...`);
  const events = [];
  for (let i = 0; i < count; i++) {
    const product = getWeightedProduct();
    const date = getSeasonalDate();
    const user = randomChoice(users);
    events.push({
      userId: user,
      productId: product.id,
      productName: product.name,
      price: product.price,
      quantity: randomInt(1, 2),
      timestamp: date
    });
  }
  await CartRemoveEvent.insertMany(events);
  console.log(`✅ Created ${events.length} cart remove events`);
};

const generatePurchaseEvents = async (count, users) => {
  console.log(`💰 Generating ${count} purchase events...`);
  const events = [];
  let orderNum = 1000;
  let attempts = 0;
  while (events.length < count && attempts < count * 3) {
    attempts++;
    const date = getSeasonalDate();
    const user = getUserWithChurnPattern(users, date);
    if (!user) continue;
    const orderId = `ORD-2024-${String(orderNum++).padStart(6, '0')}`;
    const itemCount = randomInt(1, 4);
    const items = [];
    let totalAmount = 0;
    const usedProducts = new Set();
    for (let j = 0; j < itemCount; j++) {
      let product;
      do {
        product = getWeightedProduct();
      } while (usedProducts.has(product.id) && usedProducts.size < products.length);
      usedProducts.add(product.id);
      const quantity = randomInt(1, 2);
      items.push({
        productId: product.id,
        productName: product.name,
        price: product.price,
        quantity: quantity
      });
      totalAmount += product.price * quantity;
    }
    events.push({
      userId: user,
      orderId: orderId,
      items: items,
      totalAmount: Math.round(totalAmount * 100) / 100,
      timestamp: date
    });
  }
  await PurchaseEvent.insertMany(events);
  console.log(`✅ Created ${events.length} purchase events`);
};

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting enhanced database seeding...\n');
    console.log('📅 Generating 2 years of seasonal data with 200 users\n');

    await connectDatabase();

    console.log('🧹 Clearing existing data...');
    await Promise.all([
      CartAddEvent.deleteMany({}),
      CartRemoveEvent.deleteMany({}),
      PurchaseEvent.deleteMany({})
    ]);
    console.log('✅ Cleared existing data\n');

    // Updated to 200 users
    const users = generateUsers(200);
    console.log(`👥 Generated ${users.length} users\n`);

    // More events to match larger user base
    await generateCartAddEvents(5000, users);
    await generateCartRemoveEvents(1500, users);
    await generatePurchaseEvents(2000, users);

    console.log('\n📊 Enhanced seeding completed!');
    console.log('\n📈 Data characteristics:');
    console.log('   • 200 users (60 loyal, 60 at risk, 80 churned)');
    console.log('   • 2 years of historical data');
    console.log('   • Seasonal spikes: Oct/Nov (Diwali), Jan (New Year), Dec (Christmas)');
    console.log('   • Summer dip: May/June');
    console.log('   • Ready for ML model training');

  } catch (error) {
    console.error('❌ Error seeding database:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔐 Database connection closed');
  }
};

if (require.main === module) {
  seedDatabase().then(() => {
    process.exit(0);
  }).catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
  });
}

module.exports = seedDatabase;