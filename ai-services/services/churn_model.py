import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score
from datetime import datetime

def run_churn_model(rfm_data, churn_summary):
    if len(rfm_data) < 10:
        return None, "Not enough users to train churn model"

    # ── Step 1: Build feature matrix from real user data ──────
    df = pd.DataFrame(rfm_data)

    # ── Step 2: Label each user based on recency ──────────────
    def label_user(recency):
        if recency <= 30:
            return 0   # active
        elif recency <= 60:
            return 1   # at risk
        else:
            return 2   # churned

    df['label'] = df['recency'].apply(label_user)

    # ── Step 3: Build X and y ─────────────────────────────────
    X = df[['recency', 'frequency', 'monetary']].values
    y = df['label'].values

    # ── Step 4: Scale features ────────────────────────────────
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    # ── Step 5: Train test split ──────────────────────────────
    X_train, X_test, y_train, y_test = train_test_split(
        X_scaled, y, test_size=0.2, random_state=42
    )

    # ── Step 6: Train Random Forest ───────────────────────────
    clf = RandomForestClassifier(
        n_estimators=100,
        max_depth=5,
        random_state=42
    )
    clf.fit(X_train, y_train)

    # ── Step 7: Evaluate ──────────────────────────────────────
    y_pred = clf.predict(X_test)
    accuracy = round(accuracy_score(y_test, y_pred) * 100, 2)

    # ── Step 8: Feature importance ────────────────────────────
    feature_names = [
        'Recency (days since purchase)',
        'Frequency (total orders)',
        'Monetary (total spent)'
    ]
    importances = clf.feature_importances_
    feature_importance = [
        {
            'feature': feature_names[i],
            'importance': round(float(importances[i]) * 100, 2)
        }
        for i in range(len(feature_names))
    ]
    feature_importance.sort(key=lambda x: x['importance'], reverse=True)

    # ── Step 9: Count segments ────────────────────────────────
    active = int(np.sum(y == 0))
    at_risk = int(np.sum(y == 1))
    churned = int(np.sum(y == 2))

    # ── Step 10: Package results ──────────────────────────────
    return {
        'segments': {
            'active': active,
            'at_risk': at_risk,
            'churned': churned,
            'total': len(df)
        },
        'churn_rate': round((churned / len(df)) * 100, 2),
        'at_risk_rate': round((at_risk / len(df)) * 100, 2),
        'model_accuracy': accuracy,
        'feature_importance': feature_importance,
        'top_removed_products': churn_summary['top_removed_products'],
        'abandonment_rate': churn_summary['abandonment_rate'],
        'model': 'Random Forest Classifier',
        'trees_used': 100
    }, None