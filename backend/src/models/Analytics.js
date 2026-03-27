const mongoose = require('mongoose');

// Cart Add Event Schema
const cartAddEventSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  productId: {
    type: String,
    required: true,
    index: true
  },
  productName: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Cart Remove Event Schema (Cart Abandonment)
const cartRemoveEventSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  productId: {
    type: String,
    required: true,
    index: true
  },
  productName: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
    default: 1
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Purchase Event Schema
const purchaseEventSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true,
    index: true
  },
  orderId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  items: [{
    productId: {
      type: String,
      required: true
    },
    productName: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true,
      min: 0
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    }
  }],
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  timestamp: {
    type: Date,
    default: Date.now,
    index: true
  }
});

// Analytics Summary Schema (for cached aggregations)
const analyticsSummarySchema = new mongoose.Schema({
  type: {
    type: String,
    required: true,
    enum: ['daily', 'weekly', 'monthly', 'total']
  },
  date: {
    type: Date,
    required: true
  },
  metrics: {
    totalCartAdds: { type: Number, default: 0 },
    totalCartRemovals: { type: Number, default: 0 },
    totalPurchases: { type: Number, default: 0 },
    totalRevenue: { type: Number, default: 0 },
    averageCartValue: { type: Number, default: 0 },
    averageOrderValue: { type: Number, default: 0 },
    cartToPurchaseConversion: { type: Number, default: 0 },
    cartAbandonmentRate: { type: Number, default: 0 }
  },
  topProducts: {
    cartAdds: [{ 
      productId: String, 
      productName: String, 
      count: Number 
    }],
    cartRemovals: [{ 
      productId: String, 
      productName: String, 
      count: Number 
    }],
    purchases: [{ 
      productId: String, 
      productName: String, 
      count: Number,
      revenue: Number 
    }]
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes for performance
cartAddEventSchema.index({ timestamp: -1 });
cartAddEventSchema.index({ userId: 1, timestamp: -1 });
cartAddEventSchema.index({ productId: 1, timestamp: -1 });

cartRemoveEventSchema.index({ timestamp: -1 });
cartRemoveEventSchema.index({ userId: 1, timestamp: -1 });
cartRemoveEventSchema.index({ productId: 1, timestamp: -1 });

purchaseEventSchema.index({ timestamp: -1 });
purchaseEventSchema.index({ userId: 1, timestamp: -1 });
purchaseEventSchema.index({ 'items.productId': 1, timestamp: -1 });

analyticsSummarySchema.index({ type: 1, date: -1 }, { unique: true });

// Create models
const CartAddEvent = mongoose.model('CartAddEvent', cartAddEventSchema);
const CartRemoveEvent = mongoose.model('CartRemoveEvent', cartRemoveEventSchema);
const PurchaseEvent = mongoose.model('PurchaseEvent', purchaseEventSchema);
const AnalyticsSummary = mongoose.model('AnalyticsSummary', analyticsSummarySchema);

module.exports = {
  CartAddEvent,
  CartRemoveEvent,
  PurchaseEvent,
  AnalyticsSummary
};
