import numpy as np
import pandas as pd

def run_marketing_roi(marketing_data):
    # marketing_data comes from get_marketing_data() in mongo_service.py
    # It contains weekly revenue and order counts for the last 52 weeks.
    
    if len(marketing_data) < 4:
        return None, "Not enough weeks of data to detect baseline averages."

    # ── Step 1: Load Data into DataFrame ──────────────────────
    df = pd.DataFrame(marketing_data)
    
    # Flatten the nested '_id' dictionary (year, month, week) into readable columns
    df['year'] = df['_id'].apply(lambda x: x['year'])
    df['week'] = df['_id'].apply(lambda x: x['week'])
    df['revenue'] = df['revenue'].astype(float)
    df['orders'] = df['orders'].astype(int)
    
    # Create a clean label for the charts (e.g., "2024-W12")
    df['period_label'] = df['year'].astype(str) + "-W" + df['week'].astype(str).str.zfill(2)

    # ── Step 2: Calculate Baseline (Moving Average) ───────────
    # We use a 4-week rolling average to understand the "normal" baseline revenue
    # min_periods=1 ensures we get values even for the first few weeks
    df['baseline_revenue'] = df['revenue'].rolling(window=4, min_periods=1).mean()
    
    # ── Step 3: Z-Score Anomaly Detection ─────────────────────
    # Standard deviation tells us how much revenue normally fluctuates
    revenue_std = df['revenue'].std()
    
    # Z-Score = (Actual Value - Average) / Standard Deviation
    # A Z-Score > 1.5 usually means a statistically significant spike
    df['z_score'] = (df['revenue'] - df['baseline_revenue']) / revenue_std

    # ── Step 4: Identify Spikes and Calculate ROI ─────────────
    spikes = []
    chart_data = []

    for _, row in df.iterrows():
        is_spike = row['z_score'] > 1.5
        
        extra_revenue = 0
        estimated_roi = 0
        
        if is_spike:
            # Calculate the extra revenue generated above the normal baseline
            extra_revenue = row['revenue'] - row['baseline_revenue']
            
            # Proxy ROI: Assuming marketing spend is roughly 20% of the baseline revenue for that week
            assumed_spend = row['baseline_revenue'] * 0.20
            
            if assumed_spend > 0:
                # ROI = (Net Profit from Investment / Cost of Investment) * 100
                estimated_roi = (extra_revenue / assumed_spend) * 100
        
        # Store data for the React dashboard charts
        week_data = {
            'period': row['period_label'],
            'revenue': round(row['revenue'], 2),
            'baseline': round(row['baseline_revenue'], 2),
            'z_score': round(row['z_score'], 2),
            'is_spike': bool(is_spike)
        }
        chart_data.append(week_data)
        
        # If it's a spike, log it as a successful campaign
        if is_spike:
            spikes.append({
                'period': row['period_label'],
                'actual_revenue': round(row['revenue'], 2),
                'extra_revenue': round(extra_revenue, 2),
                'estimated_roi_pct': round(estimated_roi, 2)
            })

    # ── Step 5: Sort and Package ──────────────────────────────
    # Sort spikes by highest extra revenue
    spikes = sorted(spikes, key=lambda x: x['extra_revenue'], reverse=True)

    return {
        'total_weeks_analyzed': len(df),
        'total_spikes_detected': len(spikes),
        'top_campaigns': spikes[:5],  # Top 5 most successful weeks
        'chart_data': chart_data,     # Full timeline for the React bar chart
        'model': 'Z-Score Anomaly Detection & Moving Average'
    }, None