from flask import Blueprint, jsonify

# ── Import our Data Fetchers ──────────────────────────────────
from services.mongo_service import (
    get_monthly_revenue,
    get_churn_data,
    get_user_rfm_data,
    get_product_price_sales,
    get_marketing_data
)

# ── Import our Machine Learning Models ────────────────────────
from services.forecasting_model import run_forecast
from services.churn_model import run_churn_model
from services.clustering_model import run_clustering
from services.pricing_service import run_pricing_strategy
from services.marketing_model import run_marketing_roi

# Create the Blueprint (This is what app.py imports)
insights_bp = Blueprint('insights', __name__)

# ── Route 1: Sales Forecasting (Linear Regression) ────────────
@insights_bp.route('/forecast', methods=['GET'])
def get_forecast():
    data = get_monthly_revenue()
    if not data:
        return jsonify({"error": "No revenue data found in database"}), 404
    
    result, error = run_forecast(data)
    if error:
        return jsonify({"error": error}), 500
        
    return jsonify(result), 200

# ── Route 2: Customer Churn (Random Forest) ───────────────────
@insights_bp.route('/churn', methods=['GET'])
def get_churn():
    churn_summary = get_churn_data()
    rfm_data = get_user_rfm_data()
    
    if not rfm_data:
        return jsonify({"error": "No RFM user data found"}), 404
        
    result, error = run_churn_model(rfm_data, churn_summary)
    if error:
        return jsonify({"error": error}), 500
        
    return jsonify(result), 200

# ── Route 3: Customer Segmentation (K-Means Clustering) ───────
@insights_bp.route('/clustering', methods=['GET'])
def get_clustering():
    rfm_data = get_user_rfm_data()
    if not rfm_data:
        return jsonify({"error": "No RFM user data found"}), 404
        
    result, error = run_clustering(rfm_data)
    if error:
        return jsonify({"error": error}), 500
        
    return jsonify(result), 200

# ── Route 4: Pricing Strategy (Elasticity Analysis) ───────────
@insights_bp.route('/pricing', methods=['GET'])
def get_pricing():
    product_data = get_product_price_sales()
    if not product_data:
        return jsonify({"error": "No product data found"}), 404
        
    result, error = run_pricing_strategy(product_data)
    if error:
        return jsonify({"error": error}), 500
        
    return jsonify(result), 200

# ── Route 5: Marketing ROI (Z-Score Anomaly Detection) ────────
@insights_bp.route('/marketing', methods=['GET'])
def get_marketing():
    marketing_data = get_marketing_data()
    if not marketing_data:
        return jsonify({"error": "No marketing data found"}), 404
        
    result, error = run_marketing_roi(marketing_data)
    if error:
        return jsonify({"error": error}), 500
        
    return jsonify(result), 200