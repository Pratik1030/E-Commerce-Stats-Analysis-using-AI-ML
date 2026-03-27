import pandas as pd
import numpy as np 
from sklearn.linear_model import LinearRegression
from datetime import datetime, timedelta

def run_forecast(monthly_data):
    if len(monthly_data) < 3:
        return None, "Need at least 3 months of data for forecasting"
    
    df = pd.DataFrame(monthly_data)
    df['ds'] = pd.to_datetime(df['ds'])
    df = df.sort_values('ds').reset_index(drop=True)
    df['y'] = df['y'].astype(float)

    df['t'] = np.arange(len(df)) 
    df['month'] = df['ds'].dt.month 
    df['sin_season'] = np.sin(2*np.pi*df['month']/12) 
    df['cos_season'] = np.cos(2*np.pi*df['month']/12)

    # FIX 2: Removed np.ones() because sklearn handles the intercept automatically
    X = np.column_stack([
        df['t'],                # linear trend
        df['sin_season'],       # seasonal component 1
        df['cos_season']        # seasonal component 2
    ])
    y = df['y'].values

    model = LinearRegression()
    model.fit(X, y)

    y_pred_historical = model.predict(X)

    # ── Step 7: Predict Future Months ──
    last_date = df['ds'].max()
    last_t = df['t'].max()

    future_dates = []
    future_preds = []
    future_lower = []
    future_upper = []

    residuals = y - y_pred_historical
    std_error = np.std(residuals)

    for i in range(1, 7):
        future_date = last_date + pd.DateOffset(months=i)
        future_t = last_t + i
        future_month = future_date.month

        # FIX 2: Removed the '1' to match the new X matrix
        x_future = np.array([
            future_t,
            np.sin(2 * np.pi * future_month / 12),
            np.cos(2 * np.pi * future_month / 12)
        ])

        # FIX 1: Indented all of this so it runs INSIDE the loop 6 times!
        pred = float(model.predict(x_future.reshape(1, -1))[0])

        future_dates.append(future_date.strftime('%Y-%m'))
        future_preds.append(round(max(pred, 0), 2))
        future_lower.append(round(max(pred - 1.96 * std_error, 0), 2))
        future_upper.append(round(max(pred + 1.96 * std_error, 0), 2))

    # ── Step 8: Package Historical Data ──
    historical = []
    for i, row in df.iterrows():
        historical.append({
        'date': row['ds'].strftime('%Y-%m'),
        'actual': round(float(row['y']), 2),
        'predicted': round(float(y_pred_historical[i]), 2)
    })

    # ── Step 9: Package Predicted Data ──
    predicted = [
        {
            'date': future_dates[i],
            'predicted': future_preds[i],
            'lower': future_lower[i],
            'upper': future_upper[i]
        }
        for i in range(6)
    ]
    peak_months = sorted(predicted, key=lambda x: x['predicted'], reverse=True)[:3]

    # ── Step 10: Accuracy and Coefficients ──
    ss_res = np.sum((y - y_pred_historical) ** 2)
    ss_tot = np.sum((y - np.mean(y)) ** 2)
    r2_score = round(1 - (ss_res / ss_tot), 4)

    return {
        'historical': historical,
        'predicted': predicted,
        'peak_months': peak_months,
        'r2_score': r2_score,
        'model': 'Linear Regression with Seasonal Decomposition',
        'trained_on_months': len(df),
        'coefficients': {
            # FIX 3: Replaced the broken 'theta' variables with proper sklearn model attributes
            'intercept': round(float(model.intercept_), 2),
            'trend': round(float(model.coef_[0]), 2),
            'seasonality_sin': round(float(model.coef_[1]), 2),
            'seasonality_cos': round(float(model.coef_[2]), 2)
        }
    }, None