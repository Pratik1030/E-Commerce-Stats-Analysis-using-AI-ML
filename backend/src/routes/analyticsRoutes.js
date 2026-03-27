const express = require('express');
const router = express.Router();

// Import controllers and middleware
const analyticsController = require('../controllers/analyticsController');
const { 
  validateAddToCartEvent, 
  validateRemoveFromCartEvent, 
  validatePurchaseEvent, 
  validateQueryParams,
  createRateLimiter 
} = require('../middleware/validation');

// Rate limiting middleware - 1000 requests per minute
const rateLimiter = createRateLimiter(60000, 1000);

// Event tracking endpoints (replaces Kafka producer functionality)
router.post('/track/add-to-cart', 
  rateLimiter,
  validateAddToCartEvent, 
  analyticsController.trackAddToCart
);

router.post('/track/remove-from-cart', 
  rateLimiter,
  validateRemoveFromCartEvent, 
  analyticsController.trackRemoveFromCart
);

router.post('/track/purchase', 
  rateLimiter,
  validatePurchaseEvent, 
  analyticsController.trackPurchase
);

// Core Metrics & Totals endpoints
router.get('/total-cart-adds', 
  validateQueryParams, 
  analyticsController.getTotalCartAdds
);

router.get('/total-cart-removals', 
  validateQueryParams, 
  analyticsController.getTotalCartRemovals
);

router.get('/total-purchases', 
  validateQueryParams, 
  analyticsController.getTotalPurchases
);

router.get('/total-revenue', 
  validateQueryParams, 
  analyticsController.getTotalRevenue
);

// Product Performance Insights endpoints
router.get('/top-cart-products', 
  validateQueryParams, 
  analyticsController.getTopCartProducts
);

router.get('/top-purchased-products', 
  validateQueryParams, 
  analyticsController.getTopPurchasedProducts
);

router.get('/top-removed-products', 
  validateQueryParams, 
  analyticsController.getTopRemovedProducts
);

// Value & Conversion Analysis endpoints
router.get('/average-cart-value', 
  validateQueryParams, 
  analyticsController.getAverageCartValue
);

router.get('/average-order-value', 
  validateQueryParams, 
  analyticsController.getAverageOrderValue
);

router.get('/cart-to-purchase-conversion', 
  validateQueryParams, 
  analyticsController.getCartToPurchaseConversion
);

// Dashboard endpoint - comprehensive analytics
router.get('/dashboard', 
  validateQueryParams, 
  analyticsController.getDashboardAnalytics
);

module.exports = router;
