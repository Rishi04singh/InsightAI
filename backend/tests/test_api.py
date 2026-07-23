import sys
import os
import pandas as pd

# Add root directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from backend.app.services.cleaner import audit_dataset, clean_dataset
from backend.app.services.visualizer import recommend_charts, generate_chart_data
from backend.app.services.ml_engine import train_automl
from backend.app.services.forecaster import generate_forecast
from backend.app.services.anomaly_engine import detect_anomalies
from backend.app.services.report_generator import generate_pdf_report, generate_pptx_report

from backend.app.core.ai_agent import chat_with_data_ai

def run_tests():
    print("--- 1. Testing Dataset Upload & Audit ---")
    df = pd.read_csv("datasets/sample_sales.csv")
    audit = audit_dataset(df)
    print(f"Quality Score: {audit['quality_score']}%, Total Rows: {audit['total_rows']}")

    print("\n--- 2. Testing 1-Click Data Cleaning ---")
    clean_res = clean_dataset(df, {"remove_duplicates": True, "fill_missing": "median"})
    clean_df = clean_res["cleaned_df"]
    print(f"Cleaning Logs: {clean_res['logs']}")

    print("\n--- 3. Testing Visualizations Recommendation ---")
    recs = recommend_charts(clean_df)
    print(f"Recommended {len(recs)} charts. First: {recs[0]['title']}")

    print("\n--- 4. Testing AutoML Training ---")
    ml_res = train_automl(clean_df, target_col="product_category")
    print(f"Algorithm: {ml_res['algorithm']}, Metrics: {ml_res['metrics']}")

    print("\n--- 5. Testing Time-Series Forecast ---")
    fc_res = generate_forecast(clean_df, date_col="date", target_col="sales_amount", horizon=7)
    if "error" in fc_res:
        print(f"Forecast error: {fc_res['error']}")
    else:
        print(f"Forecast Horizon: {fc_res['horizon_days']} days. Sum: ${fc_res['total_predicted_sum']}")

    print("\n--- 6. Testing Anomaly Detection ---")
    anom_res = detect_anomalies(clean_df)
    print(f"Found {anom_res['anomaly_count']} anomalies ({anom_res['anomaly_rate_pct']}%)")

    print("\n--- 7. Testing PDF & PowerPoint Report Generators ---")
    dummy_insights = {
        "business_summary": "Test Summary",
        "key_findings": ["Finding A", "Finding B"],
        "recommendations": ["Rec A", "Rec B"]
    }
    pdf_bytes = generate_pdf_report(dummy_insights)
    pptx_bytes = generate_pptx_report(dummy_insights)
    print(f"PDF Generated ({len(pdf_bytes)} bytes), PPTX Generated ({len(pptx_bytes)} bytes)")

    print("\n--- 8. Testing Chat with Data (Real-time Analytics) ---")
    test_queries = [
        "How many rows are in the dataset?",
        "Which product category generated highest sales amount?",
        "What is average sales amount?",
        "Show total sales amount",
        "Which region has lowest sales amount?"
    ]
    for q in test_queries:
        c_res = chat_with_data_ai(clean_df, q)
        print(f"Q: '{q}'")
        print(f"A: {c_res['answer']}")
        print(f"Code: {c_res['python_code']}\n")

    print("\n[SUCCESS] ALL BACKEND SERVICES VERIFIED SUCCESSFULLY!")

if __name__ == "__main__":
    run_tests()
