const { 
  CartAddEvent, 
  CartRemoveEvent, 
  PurchaseEvent, 
  AnalyticsSummary 
} = require('../models/Analytics');

class AnalyticsService {
  
  // Event tracking methods
  async trackAddToCart(eventData) {
    try {
      const { userId, productId, productName, price, quantity = 1 } = eventData;
      
      const cartAddEvent = new CartAddEvent({
        userId,
        productId,
        productName,
        price,
        quantity,
        timestamp: new Date()
      });
      
      await cartAddEvent.save();
      return cartAddEvent;
    } catch (error) {
      throw new Error(`Failed to track add to cart event: ${error.message}`);
    }
  }

  async trackRemoveFromCart(eventData) {
    try {
      const { userId, productId, productName, price, quantity = 1 } = eventData;
      
      const cartRemoveEvent = new CartRemoveEvent({
        userId,
        productId,
        productName,
        price,
        quantity,
        timestamp: new Date()
      });
      
      await cartRemoveEvent.save();
      return cartRemoveEvent;
    } catch (error) {
      throw new Error(`Failed to track remove from cart event: ${error.message}`);
    }
  }

  async trackPurchase(eventData) {
    try {
      const { userId, orderId, items, totalAmount } = eventData;
      
      const purchaseEvent = new PurchaseEvent({
        userId,
        orderId,
        items,
        totalAmount,
        timestamp: new Date()
      });
      
      await purchaseEvent.save();
      return purchaseEvent;
    } catch (error) {
      throw new Error(`Failed to track purchase event: ${error.message}`);
    }
  }

  // Analytics calculation methods
  async getTotalCartAdds(dateFilter = {}) {
    try {
      const filter = this._buildDateFilter(dateFilter);
      const result = await CartAddEvent.aggregate([
        { $match: filter },
        { 
          $group: { 
            _id: null, 
            totalCount: { $sum: 1 },
            totalQuantity: { $sum: '$quantity' }
          } 
        }
      ]);
      
      return {
        totalEvents: result[0]?.totalCount || 0,
        totalQuantity: result[0]?.totalQuantity || 0
      };
    } catch (error) {
      throw new Error(`Failed to get total cart adds: ${error.message}`);
    }
  }

  async getTotalCartRemovals(dateFilter = {}) {
    try {
      const filter = this._buildDateFilter(dateFilter);
      const result = await CartRemoveEvent.aggregate([
        { $match: filter },
        { 
          $group: { 
            _id: null, 
            totalCount: { $sum: 1 },
            totalQuantity: { $sum: '$quantity' }
          } 
        }
      ]);
      
      return {
        totalEvents: result[0]?.totalCount || 0,
        totalQuantity: result[0]?.totalQuantity || 0
      };
    } catch (error) {
      throw new Error(`Failed to get total cart removals: ${error.message}`);
    }
  }

  async getTotalPurchases(dateFilter = {}) {
    try {
      const filter = this._buildDateFilter(dateFilter);
      const result = await PurchaseEvent.aggregate([
        { $match: filter },
        { 
          $group: { 
            _id: null, 
            totalOrders: { $sum: 1 },
            totalItems: { $sum: { $sum: '$items.quantity' } }
          } 
        }
      ]);
      
      return {
        totalOrders: result[0]?.totalOrders || 0,
        totalItems: result[0]?.totalItems || 0
      };
    } catch (error) {
      throw new Error(`Failed to get total purchases: ${error.message}`);
    }
  }

  async getTotalRevenue(dateFilter = {}) {
    try {
      const filter = this._buildDateFilter(dateFilter);
      const result = await PurchaseEvent.aggregate([
        { $match: filter },
        { 
          $group: { 
            _id: null, 
            totalRevenue: { $sum: '$totalAmount' }
          } 
        }
      ]);
      
      return {
        totalRevenue: result[0]?.totalRevenue || 0
      };
    } catch (error) {
      throw new Error(`Failed to get total revenue: ${error.message}`);
    }
  }

  async getTopCartProducts(limit = 10, dateFilter = {}) {
    try {
      const filter = this._buildDateFilter(dateFilter);
      const numericLimit = parseInt(limit, 10) || 10;
      const result = await CartAddEvent.aggregate([
        { $match: filter },
        { 
          $group: { 
            _id: '$productId',
            productName: { $first: '$productName' },
            count: { $sum: 1 },
            totalQuantity: { $sum: '$quantity' },
            avgPrice: { $avg: '$price' }
          } 
        },
        { $sort: { count: -1 } },
        { $limit: numericLimit }
      ]);
      
      return result.map(item => ({
        productId: item._id,
        productName: item.productName,
        addToCartCount: item.count,
        totalQuantity: item.totalQuantity,
        averagePrice: Math.round(item.avgPrice * 100) / 100
      }));
    } catch (error) {
      throw new Error(`Failed to get top cart products: ${error.message}`);
    }
  }

  async getTopRemovedProducts(limit = 10, dateFilter = {}) {
    try {
      const filter = this._buildDateFilter(dateFilter);
      const numericLimit = parseInt(limit, 10) || 10;
      const result = await CartRemoveEvent.aggregate([
        { $match: filter },
        { 
          $group: { 
            _id: '$productId',
            productName: { $first: '$productName' },
            count: { $sum: 1 },
            totalQuantity: { $sum: '$quantity' },
            avgPrice: { $avg: '$price' }
          } 
        },
        { $sort: { count: -1 } },
        { $limit: numericLimit }
      ]);
      
      return result.map(item => ({
        productId: item._id,
        productName: item.productName,
        removeFromCartCount: item.count,
        totalQuantity: item.totalQuantity,
        averagePrice: Math.round(item.avgPrice * 100) / 100
      }));
    } catch (error) {
      throw new Error(`Failed to get top removed products: ${error.message}`);
    }
  }

  async getTopPurchasedProducts(limit = 10, dateFilter = {}) {
    try {
      const filter = this._buildDateFilter(dateFilter);
      const numericLimit = parseInt(limit, 10) || 10;
      const result = await PurchaseEvent.aggregate([
        { $match: filter },
        { $unwind: '$items' },
        { 
          $group: { 
            _id: '$items.productId',
            productName: { $first: '$items.productName' },
            purchaseCount: { $sum: 1 },
            totalQuantity: { $sum: '$items.quantity' },
            totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
            avgPrice: { $avg: '$items.price' }
          } 
        },
        { $sort: { purchaseCount: -1 } },
        { $limit: numericLimit }
      ]);
      
      return result.map(item => ({
        productId: item._id,
        productName: item.productName,
        purchaseCount: item.purchaseCount,
        totalQuantity: item.totalQuantity,
        totalRevenue: Math.round(item.totalRevenue * 100) / 100,
        averagePrice: Math.round(item.avgPrice * 100) / 100
      }));
    } catch (error) {
      throw new Error(`Failed to get top purchased products: ${error.message}`);
    }
  }

  async getAverageCartValue(dateFilter = {}) {
    try {
      const filter = this._buildDateFilter(dateFilter);
      const result = await CartAddEvent.aggregate([
        { $match: filter },
        { 
          $group: { 
            _id: null,
            avgValue: { $avg: { $multiply: ['$price', '$quantity'] } }
          } 
        }
      ]);
      
      return {
        averageCartValue: Math.round((result[0]?.avgValue || 0) * 100) / 100
      };
    } catch (error) {
      throw new Error(`Failed to get average cart value: ${error.message}`);
    }
  }

  async getAverageOrderValue(dateFilter = {}) {
    try {
      const filter = this._buildDateFilter(dateFilter);
      const result = await PurchaseEvent.aggregate([
        { $match: filter },
        { 
          $group: { 
            _id: null,
            avgOrderValue: { $avg: '$totalAmount' }
          } 
        }
      ]);
      
      return {
        averageOrderValue: Math.round((result[0]?.avgOrderValue || 0) * 100) / 100
      };
    } catch (error) {
      throw new Error(`Failed to get average order value: ${error.message}`);
    }
  }

  async getCartToPurchaseConversion(dateFilter = {}) {
    try {
      const filter = this._buildDateFilter(dateFilter);
      
      // Get users with net positive cart activity (more adds than removes)
      const cartActivity = await this._getUsersWithActiveCartItems(filter);
      
      // Get unique users who made purchases
      const purchaseUsers = await PurchaseEvent.distinct('userId', filter);
      
      const activeCartUserCount = cartActivity.length;
      const purchaseUserCount = purchaseUsers.length;
      
      // Calculate conversion rate based on users with active cart items
      const conversionRate = activeCartUserCount > 0 ? (purchaseUserCount / activeCartUserCount) * 100 : 0;
      
      // Also get total users who ever added to cart for comparison
      const allCartUsers = await CartAddEvent.distinct('userId', filter);
      
      return {
        usersWithCartAdds: allCartUsers.length, // All users who ever added items
        usersWithActiveCartItems: activeCartUserCount, // Users with net positive cart items
        usersWithPurchases: purchaseUserCount,
        conversionRate: Math.round(conversionRate * 100) / 100, // Based on active cart users
        rawConversionRate: allCartUsers.length > 0 ? Math.round((purchaseUserCount / allCartUsers.length) * 10000) / 100 : 0 // Based on all cart users
      };
    } catch (error) {
      throw new Error(`Failed to get cart to purchase conversion: ${error.message}`);
    }
  }

  // Helper method to get users with net positive cart items (more adds than removes)
  async _getUsersWithActiveCartItems(dateFilter) {
    try {
      // Aggregate cart adds and removes by user
      const cartAdds = await CartAddEvent.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: '$userId',
            totalAdded: { $sum: '$quantity' }
          }
        }
      ]);

      const cartRemoves = await CartRemoveEvent.aggregate([
        { $match: dateFilter },
        {
          $group: {
            _id: '$userId',
            totalRemoved: { $sum: '$quantity' }
          }
        }
      ]);

      // Create a map of user cart activities
      const userCartActivity = new Map();
      
      // Add cart additions
      cartAdds.forEach(user => {
        userCartActivity.set(user._id, {
          userId: user._id,
          added: user.totalAdded,
          removed: 0
        });
      });
      
      // Subtract cart removals
      cartRemoves.forEach(user => {
        if (userCartActivity.has(user._id)) {
          userCartActivity.get(user._id).removed = user.totalRemoved;
        }
      });
      
      // Filter users with net positive cart items
      const activeUsers = Array.from(userCartActivity.values())
        .filter(user => (user.added - user.removed) > 0)
        .map(user => user.userId);
      
      return activeUsers;
    } catch (error) {
      throw new Error(`Failed to get users with active cart items: ${error.message}`);
    }
  }

  // Utility method to build date filters
  _buildDateFilter(dateFilter) {
    const filter = {};
    
    if (dateFilter.startDate || dateFilter.endDate) {
      filter.timestamp = {};
      
      if (dateFilter.startDate) {
        filter.timestamp.$gte = new Date(dateFilter.startDate);
      }
      
      if (dateFilter.endDate) {
        filter.timestamp.$lte = new Date(dateFilter.endDate);
      }
    }
    
    return filter;
  }

  // Method to get comprehensive analytics dashboard data
  async getDashboardAnalytics(dateFilter = {}) {
    try {
      const [
        cartAdds,
        cartRemovals,
        purchases,
        revenue,
        topCartProducts,
        topPurchasedProducts,
        avgCartValue,
        avgOrderValue,
        conversion
      ] = await Promise.all([
        this.getTotalCartAdds(dateFilter),
        this.getTotalCartRemovals(dateFilter),
        this.getTotalPurchases(dateFilter),
        this.getTotalRevenue(dateFilter),
        this.getTopCartProducts(5, dateFilter),
        this.getTopPurchasedProducts(5, dateFilter),
        this.getAverageCartValue(dateFilter),
        this.getAverageOrderValue(dateFilter),
        this.getCartToPurchaseConversion(dateFilter)
      ]);

      return {
        summary: {
          ...cartAdds,
          ...cartRemovals,
          ...purchases,
          ...revenue,
          ...avgCartValue,
          ...avgOrderValue,
          ...conversion
        },
        topProducts: {
          mostAddedToCart: topCartProducts,
          bestSelling: topPurchasedProducts
        },
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      throw new Error(`Failed to get dashboard analytics: ${error.message}`);
    }
  }
}

module.exports = new AnalyticsService();
