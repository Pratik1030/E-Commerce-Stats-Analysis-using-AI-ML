import json
from services.mongo_service import get_product_price_sales
from services.pricing_service import run_pricing_strategy

print("🔌 Fetching product data from MongoDB...")
product_data = get_product_price_sales()

if not product_data:
    print("❌ No product data found. Check your database seeder.")
else:
    print(f"📦 Found {len(product_data)} products.")
    print("\n🧮 Running Pricing Strategy Model...\n")
    
    result, error = run_pricing_strategy(product_data)

    if error:
        print(f"❌ Error: {error}")
    else:
        print(f"✅ Model ran successfully!\n")
        print(f"📊 Market Correlation (Price vs Volume): {result['correlation']}")
        print(f"💰 Average Catalog Price: ${result['catalog_avg_price']}\n")
        
        print("🏆 Top 3 Pricing Recommendations:")
        print("-" * 50)
        # We only print the top 3 so we don't flood your terminal
        for strategy in result['strategies'][:3]:
            print(f"📦 Product: {strategy['productName']}")
            print(f"   Current Price: ${strategy['price']} | Units Sold: {strategy['volume']}")
            print(f"   Elasticity Score: {strategy['elasticity_score']}")
            print(f"   💡 Action: {strategy['recommended_strategy']}")
            print(f"   🧠 Why: {strategy['reasoning']}")
            print("-" * 50)