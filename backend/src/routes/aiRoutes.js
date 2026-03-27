const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');

// ── AI Insights Endpoints ────────────────────────────────────
// These routes will map to: http://localhost:3000/api/ai/...

// 1. Sales Forecasting (Linear Regression)
router.get('/forecast', aiController.getForecast);

// 2. Customer Churn Analysis (Random Forest)
router.get('/churn', aiController.getChurnAnalysis);

// 3. Customer Segmentation (K-Means Clustering)
router.get('/clustering', aiController.getClustering);

// 4. Pricing Strategy (Elasticity Analysis)
router.get('/pricing', aiController.getPricingStrategy);

// 5. Marketing ROI (Z-Score Spike Detection)
router.get('/marketing', aiController.getMarketingROI);

module.exports = router;