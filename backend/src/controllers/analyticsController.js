const analyticsService = require('../services/analyticsService');

class AnalyticsController {
  
  // Event tracking endpoints
  async trackAddToCart(req, res) {
    try {
      const eventData = req.body;
      const savedEvent = await analyticsService.trackAddToCart(eventData);
      
      res.status(201).json({
        success: true,
        message: 'Add to cart event tracked successfully',
        data: {
          eventId: savedEvent._id,
          userId: savedEvent.userId,
          productId: savedEvent.productId,
          productName: savedEvent.productName,
          timestamp: savedEvent.timestamp
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error tracking add to cart event:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Failed to track add to cart event',
        timestamp: new Date().toISOString()
      });
    }
  }

  async trackRemoveFromCart(req, res) {
    try {
      const eventData = req.body;
      const savedEvent = await analyticsService.trackRemoveFromCart(eventData);
      
      res.status(201).json({
        success: true,
        message: 'Remove from cart event tracked successfully',
        data: {
          eventId: savedEvent._id,
          userId: savedEvent.userId,
          productId: savedEvent.productId,
          productName: savedEvent.productName,
          timestamp: savedEvent.timestamp
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error tracking remove from cart event:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Failed to track remove from cart event',
        timestamp: new Date().toISOString()
      });
    }
  }

  async trackPurchase(req, res) {
    try {
      const eventData = req.body;
      const savedEvent = await analyticsService.trackPurchase(eventData);
      
      res.status(201).json({
        success: true,
        message: 'Purchase event tracked successfully',
        data: {
          eventId: savedEvent._id,
          userId: savedEvent.userId,
          orderId: savedEvent.orderId,
          totalAmount: savedEvent.totalAmount,
          itemCount: savedEvent.items.length,
          timestamp: savedEvent.timestamp
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error tracking purchase event:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Failed to track purchase event',
        timestamp: new Date().toISOString()
      });
    }
  }

  // Analytics query endpoints
  async getTotalCartAdds(req, res) {
    try {
      const dateFilter = analyticsController._extractDateFilter(req.query);
      const result = await analyticsService.getTotalCartAdds(dateFilter);
      
      res.status(200).json({
        success: true,
        message: 'Total cart adds retrieved successfully',
        data: result,
        filters: dateFilter,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error getting total cart adds:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Failed to retrieve total cart adds',
        timestamp: new Date().toISOString()
      });
    }
  }

  async getTotalCartRemovals(req, res) {
    try {
      const dateFilter = analyticsController._extractDateFilter(req.query);
      const result = await analyticsService.getTotalCartRemovals(dateFilter);
      
      res.status(200).json({
        success: true,
        message: 'Total cart removals retrieved successfully',
        data: result,
        filters: dateFilter,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error getting total cart removals:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Failed to retrieve total cart removals',
        timestamp: new Date().toISOString()
      });
    }
  }

  async getTotalPurchases(req, res) {
    try {
      const dateFilter = analyticsController._extractDateFilter(req.query);
      const result = await analyticsService.getTotalPurchases(dateFilter);
      
      res.status(200).json({
        success: true,
        message: 'Total purchases retrieved successfully',
        data: result,
        filters: dateFilter,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error getting total purchases:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Failed to retrieve total purchases',
        timestamp: new Date().toISOString()
      });
    }
  }

  async getTotalRevenue(req, res) {
    try {
      const dateFilter = analyticsController._extractDateFilter(req.query);
      const result = await analyticsService.getTotalRevenue(dateFilter);
      
      res.status(200).json({
        success: true,
        message: 'Total revenue retrieved successfully',
        data: result,
        filters: dateFilter,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error getting total revenue:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Failed to retrieve total revenue',
        timestamp: new Date().toISOString()
      });
    }
  }

  async getTopCartProducts(req, res) {
    try {
      const dateFilter = analyticsController._extractDateFilter(req.query);
      const limit = req.query.limit || 10;
      const result = await analyticsService.getTopCartProducts(limit, dateFilter);
      
      res.status(200).json({
        success: true,
        message: 'Top cart products retrieved successfully',
        data: result,
        filters: { ...dateFilter, limit },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error getting top cart products:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Failed to retrieve top cart products',
        timestamp: new Date().toISOString()
      });
    }
  }

  async getTopRemovedProducts(req, res) {
    try {
      const dateFilter = analyticsController._extractDateFilter(req.query);
      const limit = req.query.limit || 10;
      const result = await analyticsService.getTopRemovedProducts(limit, dateFilter);
      
      res.status(200).json({
        success: true,
        message: 'Top removed products retrieved successfully',
        data: result,
        filters: { ...dateFilter, limit },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error getting top removed products:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Failed to retrieve top removed products',
        timestamp: new Date().toISOString()
      });
    }
  }

  async getTopPurchasedProducts(req, res) {
    try {
      const dateFilter = analyticsController._extractDateFilter(req.query);
      const limit = req.query.limit || 10;
      const result = await analyticsService.getTopPurchasedProducts(limit, dateFilter);
      
      res.status(200).json({
        success: true,
        message: 'Top purchased products retrieved successfully',
        data: result,
        filters: { ...dateFilter, limit },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error getting top purchased products:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Failed to retrieve top purchased products',
        timestamp: new Date().toISOString()
      });
    }
  }

  async getAverageCartValue(req, res) {
    try {
      const dateFilter = analyticsController._extractDateFilter(req.query);
      const result = await analyticsService.getAverageCartValue(dateFilter);
      
      res.status(200).json({
        success: true,
        message: 'Average cart value retrieved successfully',
        data: result,
        filters: dateFilter,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error getting average cart value:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Failed to retrieve average cart value',
        timestamp: new Date().toISOString()
      });
    }
  }

  async getAverageOrderValue(req, res) {
    try {
      const dateFilter = analyticsController._extractDateFilter(req.query);
      const result = await analyticsService.getAverageOrderValue(dateFilter);
      
      res.status(200).json({
        success: true,
        message: 'Average order value retrieved successfully',
        data: result,
        filters: dateFilter,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error getting average order value:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Failed to retrieve average order value',
        timestamp: new Date().toISOString()
      });
    }
  }

  async getCartToPurchaseConversion(req, res) {
    try {
      const dateFilter = analyticsController._extractDateFilter(req.query);
      const result = await analyticsService.getCartToPurchaseConversion(dateFilter);
      
      res.status(200).json({
        success: true,
        message: 'Cart to purchase conversion retrieved successfully',
        data: result,
        filters: dateFilter,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error getting cart to purchase conversion:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Failed to retrieve cart to purchase conversion',
        timestamp: new Date().toISOString()
      });
    }
  }

  async getDashboardAnalytics(req, res) {
    try {
      const dateFilter = analyticsController._extractDateFilter(req.query);
      const result = await analyticsService.getDashboardAnalytics(dateFilter);
      
      res.status(200).json({
        success: true,
        message: 'Dashboard analytics retrieved successfully',
        data: result,
        filters: dateFilter,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error getting dashboard analytics:', error);
      res.status(500).json({
        success: false,
        error: 'Internal server error',
        message: 'Failed to retrieve dashboard analytics',
        timestamp: new Date().toISOString()
      });
    }
  }

  // Utility method to extract date filters from query parameters
  _extractDateFilter(query) {
    const filter = {};
    
    if (query.startDate) {
      filter.startDate = query.startDate;
    }
    
    if (query.endDate) {
      filter.endDate = query.endDate;
    }
    
    return filter;
  }
}

const analyticsController = new AnalyticsController();
module.exports = analyticsController;
