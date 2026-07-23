import pandas as pd
import numpy as np
from typing import Dict, Any, List
from sklearn.ensemble import IsolationForest

def detect_anomalies(df: pd.DataFrame, contamination: float = 0.05) -> Dict[str, Any]:
    """Detects unusual records/fraud using Isolation Forest algorithm."""
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    if not numeric_cols:
        return {"error": "Dataset requires at least 1 numeric column for anomaly detection."}

    df_num = df[numeric_cols].fillna(df[numeric_cols].median())
    
    model = IsolationForest(contamination=contamination, random_state=42)
    predictions = model.fit_predict(df_num)
    scores = model.decision_function(df_num)

    df_result = df.copy()
    df_result["is_anomaly"] = predictions == -1
    df_result["anomaly_score"] = np.round(-scores, 3)

    anomalies_df = df_result[df_result["is_anomaly"]].sort_values(by="anomaly_score", ascending=False)
    
    total_anomalies = len(anomalies_df)
    anomaly_rate = round((total_anomalies / len(df)) * 100, 2)

    anomalous_records = anomalies_df.head(25).to_dict(orient="records")

    return {
        "total_records": len(df),
        "anomaly_count": total_anomalies,
        "anomaly_rate_pct": anomaly_rate,
        "anomalous_records": anomalous_records,
        "analyzed_columns": numeric_cols
    }
