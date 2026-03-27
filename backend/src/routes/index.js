const express = require('express');
const router = express.Router();

// Import route modules
const analyticsRoutes = require('./analyticsRoutes');
const aiRoutes = require('./aiRoutes');

// API version info
router.get('/', (req, res) => {
  res.json({
    message: 'E-Commerce Analytics API v1.0.0',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    description: 'Real-time analytics API for e-commerce platforms built with Express.js and MongoDB',
    availableRoutes: {
      analytics: '/api/analytics',
      ai: '/api/ai' //
    },
    features: {
      tracking: ['add-to-cart', 'cart-removals', 'purchases'],
      analytics: ['revenue', 'conversion-rates', 'product-insights'],
      metrics: ['totals', 'top-products', 'averages', 'conversions']
    }
  });
});

// Mount route modules
router.use('/analytics', analyticsRoutes);
router.use('/ai', aiRoutes);

module.exports = router;
