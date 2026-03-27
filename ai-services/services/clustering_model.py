import numpy as np
import pandas as pd
from sklearn.cluster import KMeans
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import silhouette_score


def run_clustering(rfm_data):
    if len(rfm_data) < 6:
        return None, "Not enough users to cluster"

    # ── Step 1: Build DataFrame from real user data ────────────
    df = pd.DataFrame(rfm_data)
    X = df[['recency', 'frequency', 'monetary']].values

    # ── Step 2: Scale features ────────────────────────────────
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)

    # ── Step 3: Elbow Method to find optimal K ────────────────
    inertias = []
    k_range = range(2, 7)
    for k in k_range:
        km = KMeans(n_clusters=k, random_state=42, n_init=10)
        km.fit(X_scaled)
        inertias.append(km.inertia_)

    # ── Step 4: Train KMeans with K=3 ────────────────────────
    kmeans = KMeans(n_clusters=3, random_state=42, n_init=10)
    kmeans.fit(X_scaled)
    labels = kmeans.labels_

    # ── Step 5: Silhouette Score ──────────────────────────────
    sil_score = round(silhouette_score(X_scaled, labels), 4)

    # ── Step 6: Analyze each cluster ─────────────────────────
    df['cluster'] = labels
    clusters = []

    for i in range(3):
        cluster_df = df[df['cluster'] == i]
        avg_recency = round(float(cluster_df['recency'].mean()), 1)
        avg_frequency = round(float(cluster_df['frequency'].mean()), 1)
        avg_monetary = round(float(cluster_df['monetary'].mean()), 2)

        # Name cluster based on recency
        if avg_recency < 30:
            name = 'VIP Customers'
        elif avg_recency < 60:
            name = 'At Risk Customers'
        else:
            name = 'Lost Customers'

        clusters.append({
            'cluster_id': i,
            'name': name,
            'size': len(cluster_df),
            'avg_recency_days': avg_recency,
            'avg_orders': avg_frequency,
            'avg_spent': avg_monetary
        })

    # ── Step 7: Scatter plot data (recency vs monetary) ───────
    scatter_data = [
        {
            'x': round(float(X[i][0]), 1),   # recency
            'y': round(float(X[i][2]), 2),   # monetary
            'cluster': int(labels[i]),
            'userId': rfm_data[i]['userId']
        }
        for i in range(len(X))
    ]

    # ── Step 8: Elbow chart data ──────────────────────────────
    elbow_data = [
        {'k': k, 'inertia': round(inertias[i], 2)}
        for i, k in enumerate(k_range)
    ]

    return {
        'clusters': clusters,
        'scatter_data': scatter_data,
        'elbow_data': elbow_data,
        'silhouette_score': sil_score,
        'model': 'K-Means Clustering',
        'k': 3
    }, None

