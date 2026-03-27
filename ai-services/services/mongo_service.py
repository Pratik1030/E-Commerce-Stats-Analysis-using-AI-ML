from pymongo import MongoClient
from datetime import datetime, timedelta
import os
from dotenv import load_dotenv

load_dotenv()

def get_db():
    client = MongoClient(os.getenv("MONGO_URI"))
    return client["analytics_db"]

def get_monthly_revenue():
    db = get_db()
    pipeline = [
        {
            "$group": {
                "_id": {
                    "year": {"$year": "$timestamp"},
                    "month": {"$month": "$timestamp"}
                },
                "revenue": {"$sum": "$totalAmount"},
                "orders": {"$sum": 1}
            }
        },
        {"$sort": {"_id.year": 1, "_id.month": 1}}
    ]
    results = list(db.purchaseevents.aggregate(pipeline))
    return [
        {
            "ds": f"{r['_id']['year']}-{str(r['_id']['month']).zfill(2)}-01",
            "y": r["revenue"],
            "orders": r["orders"]
        }
        for r in results
    ]

def get_product_price_sales():
    db = get_db()
    pipeline = [
        {
            "$unwind": "$items"
        },
        {
            "$group": {
                "_id": "$items.productId",
                "productName": {"$first": "$items.productName"},
                "avgPrice": {"$avg": "$items.price"},
                "totalSold": {"$sum": "$items.quantity"},
                "totalRevenue": {"$sum": {"$multiply": ["$items.price", "$items.quantity"]}}
            }
        },
        {"$sort": {"totalRevenue": -1}}
    ]
    return list(db.purchaseevents.aggregate(pipeline))

def get_churn_data():
    db = get_db()
    pipeline = [
        {
            "$group": {
                "_id": "$userId",
                "totalPurchases": {"$sum": 1},
                "lastPurchase": {"$max": "$timestamp"},
                "firstPurchase": {"$min": "$timestamp"},
                "totalSpent": {"$sum": "$totalAmount"}
            }
        }
    ]
    users = list(db.purchaseevents.aggregate(pipeline))
    
    now = datetime.utcnow()
    churned = 0
    at_risk = 0
    active = 0
    
    for user in users:
        days_since = (now - user["lastPurchase"]).days
        if days_since > 60:
            churned += 1
        elif days_since > 30:
            at_risk += 1
        else:
            active += 1
    
    # Cart abandonment rate
    total_cart_adds = db.cartaddevents.count_documents({})
    total_purchases = db.purchaseevents.count_documents({})
    abandonment_rate = round(
        ((total_cart_adds - total_purchases) / total_cart_adds * 100)
        if total_cart_adds > 0 else 0, 2
    )
    
    # Top removed products
    top_removed = list(db.cartremoveevents.aggregate([
        {"$group": {
            "_id": "$productId",
            "productName": {"$first": "$productName"},
            "count": {"$sum": 1}
        }},
        {"$sort": {"count": -1}},
        {"$limit": 5}
    ]))
    
    return {
        "churned": churned,
        "at_risk": at_risk,
        "active": active,
        "total_users": len(users),
        "abandonment_rate": abandonment_rate,
        "top_removed_products": top_removed
    }

def get_marketing_data():
    db = get_db()
    pipeline = [
        {
            "$group": {
                "_id": {
                    "year": {"$year": "$timestamp"},
                    "month": {"$month": "$timestamp"},
                    "week": {"$week": "$timestamp"}
                },
                "revenue": {"$sum": "$totalAmount"},
                "orders": {"$sum": 1}
            }
        },
        {"$sort": {"_id.year": 1, "_id.month": 1, "_id.week": 1}},
        {"$limit": 52}
    ]

    results = list(db.purchaseevents.aggregate(pipeline))
    return results

def get_user_rfm_data():
    db = get_db()
    now = datetime.utcnow()
    
    pipeline = [
        {
            "$group": {
                "_id": "$userId",
                "lastPurchase": {"$max": "$timestamp"},
                "totalOrders": {"$sum": 1},
                "totalSpent": {"$sum": "$totalAmount"}
            }
        }
    ]
    
    users = list(db.purchaseevents.aggregate(pipeline))
    
    # Calculate recency for each user
    rfm_data = []
    for user in users:
        days_since = (now - user["lastPurchase"]).days
        rfm_data.append({
            "userId": user["_id"],
            "recency": days_since,
            "frequency": user["totalOrders"],
            "monetary": round(user["totalSpent"], 2)
        })
    
    return rfm_data