from services.mongo_service import get_marketing_data
from services.marketing_model import run_marketing_roi

print("🔌 Fetching marketing data from MongoDB...")
marketing_data = get_marketing_data()

if not marketing_data:
    print("❌ No marketing data found. Check your database seeder.")
else:
    print(f"📈 Found {len(marketing_data)} weeks of data.")
    print("\n🚀 Running Marketing ROI Model (Z-Score Spike Detection)...\n")
    
    result, error = run_marketing_roi(marketing_data)

    if error:
        print(f"❌ Error: {error}")
    else:
        print(f"✅ Model ran successfully!\n")
        print(f"📅 Total Weeks Analyzed: {result['total_weeks_analyzed']}")
        print(f"🎯 Total Spikes Detected: {result['total_spikes_detected']}\n")
        
        print("🏆 Top Successful Campaigns (Spikes):")
        print("-" * 50)
        # We print the top campaigns identified by the Z-Score
        for campaign in result['top_campaigns']:
            print(f"🗓️  Period: {campaign['period']}")
            print(f"   💰 Actual Revenue: ${campaign['actual_revenue']}")
            print(f"   📈 Extra Revenue (Above Baseline): ${campaign['extra_revenue']}")
            print(f"   📊 Estimated ROI: {campaign['estimated_roi_pct']}%")
            print("-" * 50)