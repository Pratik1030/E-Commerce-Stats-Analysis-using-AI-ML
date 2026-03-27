# 🛒 E-Commerce Analytics Platform
### *With AI-Powered Intelligence Layer*

> A full-stack microservices system built with MERN + Python/Flask, featuring real Machine Learning models trained on live data — not just API calls.

---

## 🌟 What Makes This Different

Most analytics dashboards just *display* data. This one **thinks** about it.

Five custom-trained ML models run in a dedicated Python microservice, analyzing your e-commerce data to predict the future, identify at-risk customers, and recommend pricing strategies — all visualized in a real-time React dashboard.

---

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    React Frontend                        │
│              localhost:3001  (Power BI Style UI)         │
└──────────────────────┬──────────────────────────────────┘
                       │ HTTP
┌──────────────────────▼──────────────────────────────────┐
│               Node.js / Express Backend                  │
│                    localhost:3000                         │
│         (REST API + MongoDB Aggregation Pipelines)       │
└──────────┬───────────────────────────┬───────────────────┘
           │ MongoDB                   │ HTTP
┌──────────▼──────────┐  ┌────────────▼────────────────────┐
│      MongoDB        │  │     Python / Flask AI Service    │
│   analytics_db      │  │          localhost:5000           │
│  2 Years of Data    │  │   5 ML Models trained on data    │
└─────────────────────┘  └──────────────────────────────────┘
```

---

## 🤖 The Intelligence Layer — 5 ML Models

| Model | Algorithm | Purpose |
|-------|-----------|---------|
| 📈 Sales Forecasting | **Linear Regression** + Seasonal Decomposition | Predicts next 6 months of revenue |
| 👥 Churn Prediction | **Random Forest Classifier** | Identifies customers likely to leave |
| 🎯 Customer Segmentation | **K-Means Clustering** | Groups users by RFM behaviour |
| 💰 Pricing Strategy | **Correlation + Elasticity Analysis** | Finds optimal price points |
| 📣 Marketing ROI | **Z-Score Anomaly Detection** | Detects campaign performance spikes |

### What "Trained on Live Data" Means
These models don't call an external AI API. They:
1. Pull real purchase/cart data from **MongoDB** via aggregation pipelines
2. Engineer features (RFM: Recency, Frequency, Monetary)
3. Train scikit-learn models **on your actual data**
4. Return predictions with accuracy scores, confidence intervals, and feature importance

---

## 📊 Dashboard Features

### Existing Analytics
- ⚡ **Real-time Event Tracking** — cart adds, removals, purchases
- 📦 **Revenue by Product** — bar charts with top performers
- 🔄 **Conversion Analysis** — cart → purchase funnel
- 🔔 **Live Notifications** — real-time sidebar alerts
- 🔁 **Auto-refresh** every 30 seconds

### AI Insights Panel *(New)*
- 📈 **Sales Forecast Chart** — actual vs predicted with 95% confidence band
- 🧩 **Customer Cluster Scatter Plot** — recency vs monetary, color-coded by segment
- 🌡️ **Churn Risk Breakdown** — active / at-risk / churned with feature importance
- 💡 **Pricing Recommendations** — elasticity curves per product
- 📣 **Marketing Spike Detection** — weekly revenue with anomaly highlights

---

## 🛠️ Technology Stack

### Frontend
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white&style=flat-square)
![TailwindCSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?logo=tailwindcss&logoColor=white&style=flat-square)
![ChartJS](https://img.shields.io/badge/Chart.js-4-FF6384?logo=chartdotjs&logoColor=white&style=flat-square)

### Backend
![Node](https://img.shields.io/badge/Node.js-22-339933?logo=nodedotjs&logoColor=white&style=flat-square)
![Express](https://img.shields.io/badge/Express.js-4-000000?logo=express&logoColor=white&style=flat-square)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?logo=mongodb&logoColor=white&style=flat-square)

### AI Service
![Python](https://img.shields.io/badge/Python-3.13-3776AB?logo=python&logoColor=white&style=flat-square)
![Flask](https://img.shields.io/badge/Flask-3.1-000000?logo=flask&logoColor=white&style=flat-square)
![scikit-learn](https://img.shields.io/badge/scikit--learn-1.4-F7931E?logo=scikitlearn&logoColor=white&style=flat-square)
![NumPy](https://img.shields.io/badge/NumPy-1.26-013243?logo=numpy&logoColor=white&style=flat-square)
![Pandas](https://img.shields.io/badge/Pandas-2.1-150458?logo=pandas&logoColor=white&style=flat-square)

---

## 🚀 Quick Start

### Prerequisites
- Node.js v16+
- Python 3.10+
- MongoDB (local or Atlas)

### 1. Clone & Setup

```bash
git clone https://github.com/yourusername/ecommerce-analytics.git
cd ecommerce-analytics
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB URI
npm run seed       # generates 2 years of realistic seasonal data
npm run dev        # starts on http://localhost:3000
```

### 3. AI Service

```bash
cd ai-services
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
# Edit .env with your MONGO_URI
python app.py                # starts on http://localhost:5000
```

### 4. Frontend

```bash
cd frontend
npm install
npm start                    # starts on http://localhost:3001
```

---

## 🌱 The Seeder — Engineered Training Data

The seeder doesn't just generate random data. It uses **rejection sampling** to create realistic seasonal patterns:

```
November (Diwali + Black Friday) → 3.0x multiplier
October (Diwali)                 → 2.5x multiplier
January (New Year)               → 2.0x multiplier
June (Summer dip)                → 0.6x multiplier
```

It also encodes **churn patterns** directly into user behaviour:
- 🟢 Users 1–60 → Loyal (buy throughout all 2 years)
- 🟡 Users 61–120 → At Risk (stopped buying 30–60 days ago)
- 🔴 Users 121–200 → Churned (only bought 6+ months ago)

This gives the ML models real signal to learn from, not noise.

---

## 🔌 API Endpoints

### Analytics
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/analytics/dashboard` | Full analytics summary |
| `GET` | `/api/analytics/total-revenue` | Revenue totals |
| `GET` | `/api/analytics/top-purchased-products` | Best sellers |
| `GET` | `/api/analytics/cart-to-purchase-conversion` | Conversion rate |
| `POST` | `/api/analytics/track/add-to-cart` | Track cart event |
| `POST` | `/api/analytics/track/purchase` | Track purchase |

### AI Insights
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/ai/forecast` | Sales forecast (Linear Regression) |
| `GET` | `/api/ai/churn` | Churn analysis (Random Forest) |
| `GET` | `/api/ai/clusters` | Customer segments (K-Means) |
| `GET` | `/api/ai/pricing` | Pricing strategy (Elasticity) |
| `GET` | `/api/ai/marketing` | Marketing ROI (Z-Score) |

---

## 🧠 ML Concepts Used — Viva Ready

### Linear Regression (Forecasting)
```
Revenue = θ₀ + θ₁×time + θ₂×sin(month) + θ₃×cos(month)
```
Sin + cos encode yearly seasonality. The model learns trend AND seasonal patterns simultaneously. Accuracy measured with R² score.

### Random Forest (Churn)
100 decision trees each vote on whether a user is active / at-risk / churned based on **RFM features**. Majority vote wins. Feature importance tells us which factor drives churn most.

### K-Means Clustering (Segmentation)
Unsupervised — no labels needed. Groups users by behaviour similarity in RFM space. Optimal K selected using the **Elbow Method**. Quality measured with **Silhouette Score**.

### Z-Score Anomaly Detection (Marketing)
```
Z = (value - mean) / std_deviation
```
Weeks with Z > 2 are flagged as marketing campaign spikes — statistically significant revenue anomalies.

---

## 📁 Project Structure

```
ecommerce-analytics/
├── ai-services/
│   ├── services/
│   │   ├── mongo_service.py        # MongoDB data fetcher
│   │   ├── forecasting_model.py    # Linear Regression
│   │   ├── churn_model.py          # Random Forest
│   │   ├── clustering_model.py     # K-Means
│   │   ├── pricing_model.py        # Elasticity Analysis
│   │   └── marketing_model.py      # Z-Score Detection
│   ├── routes/
│   │   └── insights.py             # Flask routes
│   ├── app.py                      # Flask entry point
│   └── requirements.txt
├── backend/
│   ├── src/
│   │   ├── models/Analytics.js     # MongoDB schemas
│   │   ├── controllers/            # Business logic
│   │   ├── routes/                 # Express routes
│   │   └── services/               # Data aggregation
│   ├── scripts/
│   │   └── seedDatabase.js         # Enhanced seeder
│   └── server.js
└── frontend/
    └── src/
        ├── components/
        │   ├── Dashboard.js
        │   ├── AIInsights.js
        │   ├── EventTracker.js
        │   └── NotificationSidebar.js
        ├── services/api.js
        └── App.js
```

---

## 🏆 Key Engineering Decisions

**Why a separate Python microservice?**
scikit-learn and NumPy are Python-native. Running ML in Node.js would mean using inferior JS ports. Keeping Python isolated also means the ML layer can be scaled or swapped independently.

**Why not use an AI API (OpenAI, Claude)?**
The models are trained on *your* data. This means predictions are specific to your business patterns, not generic — and you can explain every mathematical decision the model makes.

**Why rejection sampling in the seeder?**
Simple random data gives uniform distribution — no seasonal peaks. Rejection sampling creates the non-uniform, spike-heavy distribution that real e-commerce data has, giving ML models real patterns to learn.

---

## 👨‍💻 Built By

**Pratik** — IT Engineering Student, Mumbai University (SEM 4)

> *"Tonight was a masterclass in end-to-end product engineering. We didn't just build a website — we built a microservices system with a real intelligence layer."*

---

## 📄 License

MIT License — feel free to use, modify, and build on this.

---

<div align="center">

**⭐ Star this repo if it helped you understand how ML integrates into real full-stack systems**

</div>
