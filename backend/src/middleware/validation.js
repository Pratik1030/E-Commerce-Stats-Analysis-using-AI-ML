const validateAddToCartEvent = (req, res, next) => {
  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({
      error: 'Validation failed',
      message: 'Request body is required and must be valid JSON',
      timestamp: new Date().toISOString()
    });
  }
  
  const { userId, productId, productName, price, quantity } = req.body;
  
  const errors = [];
  
  if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
    errors.push('userId is required and must be a non-empty string');
  }
  
  if (!productId || typeof productId !== 'string' || productId.trim().length === 0) {
    errors.push('productId is required and must be a non-empty string');
  }
  
  if (!productName || typeof productName !== 'string' || productName.trim().length === 0) {
    errors.push('productName is required and must be a non-empty string');
  }
  
  if (price === undefined || price === null || typeof price !== 'number' || price < 0) {
    errors.push('price is required and must be a non-negative number');
  }
  
  if (quantity !== undefined && (typeof quantity !== 'number' || quantity < 1 || !Number.isInteger(quantity))) {
    errors.push('quantity must be a positive integer');
  }
  
  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      message: 'Invalid add to cart event data',
      details: errors,
      timestamp: new Date().toISOString()
    });
  }
  
  // Sanitize and set defaults
  req.body = {
    userId: userId.trim(),
    productId: productId.trim(),
    productName: productName.trim(),
    price: Number(price),
    quantity: quantity ? Number(quantity) : 1
  };
  
  next();
};

const validateRemoveFromCartEvent = (req, res, next) => {
  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({
      error: 'Validation failed',
      message: 'Request body is required and must be valid JSON',
      timestamp: new Date().toISOString()
    });
  }
  
  const { userId, productId, productName, price, quantity } = req.body;
  
  const errors = [];
  
  if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
    errors.push('userId is required and must be a non-empty string');
  }
  
  if (!productId || typeof productId !== 'string' || productId.trim().length === 0) {
    errors.push('productId is required and must be a non-empty string');
  }
  
  if (!productName || typeof productName !== 'string' || productName.trim().length === 0) {
    errors.push('productName is required and must be a non-empty string');
  }
  
  if (price === undefined || price === null || typeof price !== 'number' || price < 0) {
    errors.push('price is required and must be a non-negative number');
  }
  
  if (quantity !== undefined && (typeof quantity !== 'number' || quantity < 1 || !Number.isInteger(quantity))) {
    errors.push('quantity must be a positive integer');
  }
  
  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      message: 'Invalid remove from cart event data',
      details: errors,
      timestamp: new Date().toISOString()
    });
  }
  
  // Sanitize and set defaults
  req.body = {
    userId: userId.trim(),
    productId: productId.trim(),
    productName: productName.trim(),
    price: Number(price),
    quantity: quantity ? Number(quantity) : 1
  };
  
  next();
};

const validatePurchaseEvent = (req, res, next) => {
  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({
      error: 'Validation failed',
      message: 'Request body is required and must be valid JSON',
      timestamp: new Date().toISOString()
    });
  }
  
  const { userId, orderId, items, totalAmount } = req.body;
  
  const errors = [];
  
  if (!userId || typeof userId !== 'string' || userId.trim().length === 0) {
    errors.push('userId is required and must be a non-empty string');
  }
  
  if (!orderId || typeof orderId !== 'string' || orderId.trim().length === 0) {
    errors.push('orderId is required and must be a non-empty string');
  }
  
  if (!Array.isArray(items) || items.length === 0) {
    errors.push('items is required and must be a non-empty array');
  } else {
    items.forEach((item, index) => {
      if (!item.productId || typeof item.productId !== 'string' || item.productId.trim().length === 0) {
        errors.push(`items[${index}].productId is required and must be a non-empty string`);
      }
      
      if (!item.productName || typeof item.productName !== 'string' || item.productName.trim().length === 0) {
        errors.push(`items[${index}].productName is required and must be a non-empty string`);
      }
      
      if (item.price === undefined || item.price === null || typeof item.price !== 'number' || item.price < 0) {
        errors.push(`items[${index}].price is required and must be a non-negative number`);
      }
      
      if (item.quantity === undefined || item.quantity === null || typeof item.quantity !== 'number' || item.quantity < 1 || !Number.isInteger(item.quantity)) {
        errors.push(`items[${index}].quantity is required and must be a positive integer`);
      }
    });
  }
  
  if (totalAmount === undefined || totalAmount === null || typeof totalAmount !== 'number' || totalAmount < 0) {
    errors.push('totalAmount is required and must be a non-negative number');
  }
  
  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      message: 'Invalid purchase event data',
      details: errors,
      timestamp: new Date().toISOString()
    });
  }
  
  // Sanitize data
  req.body = {
    userId: userId.trim(),
    orderId: orderId.trim(),
    items: items.map(item => ({
      productId: item.productId.trim(),
      productName: item.productName.trim(),
      price: Number(item.price),
      quantity: Number(item.quantity)
    })),
    totalAmount: Number(totalAmount)
  };
  
  next();
};

const validateQueryParams = (req, res, next) => {
  const { startDate, endDate, limit } = req.query;
  
  const errors = [];
  
  // Validate date parameters
  if (startDate) {
    const start = new Date(startDate);
    if (isNaN(start.getTime())) {
      errors.push('startDate must be a valid ISO date string');
    } else {
      req.query.startDate = start.toISOString();
    }
  }
  
  if (endDate) {
    const end = new Date(endDate);
    if (isNaN(end.getTime())) {
      errors.push('endDate must be a valid ISO date string');
    } else {
      req.query.endDate = end.toISOString();
    }
  }
  
  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    if (start >= end) {
      errors.push('startDate must be before endDate');
    }
  }
  
  // Validate limit parameter
  if (limit) {
    const limitNum = parseInt(limit, 10);
    if (isNaN(limitNum) || limitNum < 1 || limitNum > 100) {
      errors.push('limit must be a number between 1 and 100');
    } else {
      req.query.limit = limitNum;
    }
  }
  
  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      message: 'Invalid query parameters',
      details: errors,
      timestamp: new Date().toISOString()
    });
  }
  
  next();
};

// Rate limiting middleware (simple in-memory implementation)
const createRateLimiter = (windowMs = 60000, maxRequests = 100) => {
  const requests = new Map();
  
  return (req, res, next) => {
    const clientId = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    const windowStart = now - windowMs;
    
    if (!requests.has(clientId)) {
      requests.set(clientId, []);
    }
    
    const clientRequests = requests.get(clientId);
    
    // Remove old requests outside the window
    const validRequests = clientRequests.filter(timestamp => timestamp > windowStart);
    
    if (validRequests.length >= maxRequests) {
      return res.status(429).json({
        error: 'Rate limit exceeded',
        message: `Too many requests. Maximum ${maxRequests} requests per ${windowMs / 1000} seconds allowed`,
        retryAfter: Math.ceil(windowMs / 1000),
        timestamp: new Date().toISOString()
      });
    }
    
    validRequests.push(now);
    requests.set(clientId, validRequests);
    
    next();
  };
};

module.exports = {
  validateAddToCartEvent,
  validateRemoveFromCartEvent,
  validatePurchaseEvent,
  validateQueryParams,
  createRateLimiter
};
