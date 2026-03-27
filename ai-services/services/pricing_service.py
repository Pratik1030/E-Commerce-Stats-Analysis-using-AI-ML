import numpy as np
import pandas as pd

def run_pricing_strategy(product_data):
    # product_data comes from get_product_price_sales() in mongo_service.py
    if len(product_data) < 3:
        return None, "Not enough data for pricing analysis"

    # ── Step 1: Load Data into DataFrame ──────────────────────
    df = pd.DataFrame(product_data)
    df['avgPrice'] = df['avgPrice'].astype(float)
    df['totalSold'] = df['totalSold'].astype(float)
    df['totalRevenue'] = df['totalRevenue'].astype(float)

    # ── Step 2: Catalog Correlation (Price vs. Volume) ────────
    # Pearson correlation: measures the linear relationship between price and quantity sold
    correlation = round(df['avgPrice'].corr(df['totalSold']), 4)

    # ── Step 3: Calculate Price Elasticity Proxies ────────────
    avg_catalog_price = df['avgPrice'].mean()
    avg_catalog_volume = df['totalSold'].mean()

    strategies = []
    scatter_data = []

    for _, row in df.iterrows():
        price = row['avgPrice']
        volume = row['totalSold']
        revenue = row['totalRevenue']

        # % difference from catalog average
        pct_price_diff = (price - avg_catalog_price) / avg_catalog_price
        pct_vol_diff = (volume - avg_catalog_volume) / avg_catalog_volume

        # Proxy Elasticity = % Change in Quantity / % Change in Price
        if pct_price_diff != 0:
            elasticity = abs(pct_vol_diff / pct_price_diff)
        else:
            elasticity = 1.0  # Fallback to prevent division by zero
            
        elasticity = round(float(elasticity), 2)

        # ── Step 4: Determine Pricing Strategy ────────────────
        if elasticity > 1.2 and price > avg_catalog_price:
            strategy = "Discount / Bundle"
            reason = "Highly price sensitive (Elastic). Lowering price will spike volume."
        elif elasticity < 0.8:
            strategy = "Premium / Increase Price"
            reason = "Inelastic demand. Customers buy regardless of price."
        else:
            strategy = "Maintain Price"
            reason = "Optimal equilibrium reached (Unitary Elasticity)."

        strategies.append({
            'productId': row['_id'],
            'productName': row['productName'],
            'price': round(price, 2),
            'volume': int(volume),
            'revenue': round(revenue, 2),
            'elasticity_score': elasticity,
            'recommended_strategy': strategy,
            'reasoning': reason
        })

        # Data for the React Scatter Plot
        scatter_data.append({
            'x': round(price, 2),
            'y': int(volume),
            'productName': row['productName']
        })

    # ── Step 5: Sort and Package ──────────────────────────────
    # Sort products by highest revenue to give priority insights
    strategies = sorted(strategies, key=lambda x: x['revenue'], reverse=True)

    return {
        'correlation': correlation,
        'catalog_avg_price': round(avg_catalog_price, 2),
        'strategies': strategies[:10],  # Return top 10 revenue drivers
        'scatter_data': scatter_data,
        'model': 'Price Elasticity & Correlation Analysis'
    }, None