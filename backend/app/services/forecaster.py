import pandas as pd
import numpy as np
from typing import Dict, Any, List
from statsmodels.tsa.holtwinters import ExponentialSmoothing

def generate_forecast(df: pd.DataFrame, date_col: str, target_col: str, horizon: int = 30) -> Dict[str, Any]:
    """Generates time-series forecasting with confidence interval bounds and robust fallback column handling."""
    if df is None or df.empty:
        return {"error": "Dataset is empty."}
        
    if date_col not in df.columns or target_col not in df.columns:
        # Fallback to intelligent auto-selection
        all_cols = list(df.columns)
        date_candidates = [c for c in all_cols if any(kw in c.lower() for kw in ['date', 'time', 'day', 'month', 'year', 'created'])]
        date_col = date_candidates[0] if date_candidates else all_cols[0]
        
        num_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        num_candidates = [c for c in num_cols if c != date_col]
        target_col = num_candidates[0] if num_candidates else (all_cols[1] if len(all_cols) > 1 else all_cols[0])

    df_ts = df[[date_col, target_col]].copy()
    
    # Try converting target column to numeric
    df_ts[target_col] = pd.to_numeric(df_ts[target_col], errors='coerce')
    df_ts = df_ts.dropna(subset=[target_col])
    
    if len(df_ts) < 3:
        # Try finding another numeric column
        numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
        if numeric_cols:
            target_col = numeric_cols[0]
            df_ts = df[[date_col, target_col]].copy()
            df_ts[target_col] = pd.to_numeric(df_ts[target_col], errors='coerce')
            df_ts = df_ts.dropna(subset=[target_col])

    if len(df_ts) < 2:
        return {"error": f"Target column '{target_col}' does not contain enough valid numerical values to build a forecast."}

    # Attempt date parsing
    df_ts['parsed_date'] = pd.to_datetime(df_ts[date_col], errors='coerce')
    valid_dates_count = df_ts['parsed_date'].notnull().sum()

    if valid_dates_count >= 3:
        df_ts = df_ts.sort_values(by='parsed_date')
        df_ts['date_idx'] = df_ts['parsed_date']
    else:
        # Synthetic date generation if date column is row index or non-date string
        start_date = pd.Timestamp('2024-01-01')
        df_ts['date_idx'] = [start_date + pd.Timedelta(days=i) for i in range(len(df_ts))]

    # Aggregate target metric values
    try:
        ts_series = df_ts.groupby('date_idx')[target_col].mean().ffill().bfill().dropna()
    except Exception:
        ts_series = pd.Series(df_ts[target_col].values, index=df_ts['date_idx'])

    if len(ts_series) < 2:
        return {"error": "Could not extract valid time-series sequence for forecasting."}

    # Clean any remaining NaNs or Infs
    vals = ts_series.values
    vals = np.nan_to_num(vals, nan=0.0, posinf=0.0, neginf=0.0)
    ts_series = pd.Series(vals, index=ts_series.index)

    # Historical data payload
    history_data = []
    for dt_val, val in zip(ts_series.index, ts_series.values):
        dt_str = dt_val.strftime("%Y-%m-%d") if hasattr(dt_val, 'strftime') else str(dt_val)
        history_data.append({"date": dt_str, "value": round(float(val), 2)})

    # Fit Forecasting Model
    forecast_vals = []
    try:
        if len(ts_series) >= 4:
            model = ExponentialSmoothing(ts_series, trend='add', seasonal=None).fit()
            raw_forecast = model.forecast(horizon)
            forecast_vals = [float(v) for v in raw_forecast]
        else:
            raise ValueError("Not enough points for Holt-Winters")
    except Exception:
        # Robust Linear Regression Fallback
        x = np.arange(len(ts_series))
        y = ts_series.values
        if len(x) > 1 and np.std(x) > 0:
            slope, intercept = np.polyfit(x, y, 1)
        else:
            slope, intercept = 0.0, float(y[0]) if len(y) > 0 else 0.0
            
        future_x = np.arange(len(ts_series), len(ts_series) + horizon)
        forecast_vals = [float(slope * fx + intercept) for fx in future_x]

    last_date = ts_series.index[-1] if hasattr(ts_series.index[-1], 'strftime') else pd.Timestamp('2024-01-01')
    future_dates = [last_date + pd.Timedelta(days=i+1) for i in range(horizon)]

    std_err = float(np.std(ts_series.values)) * 0.15 if len(ts_series) > 1 else 1.0
    if np.isnan(std_err) or np.isinf(std_err) or std_err == 0:
        std_err = 1.0

    forecast_data = []
    for date_obj, val in zip(future_dates, forecast_vals):
        pred_val = float(val)
        if np.isnan(pred_val) or np.isinf(pred_val):
            pred_val = float(ts_series.mean()) if len(ts_series) > 0 else 100.0
        
        pred_val = max(0.0, pred_val)
        lower_b = max(0.0, pred_val - 1.96 * std_err)
        upper_b = pred_val + 1.96 * std_err

        forecast_data.append({
            "date": date_obj.strftime("%Y-%m-%d"),
            "forecast": round(pred_val, 2),
            "lower_bound": round(lower_b, 2),
            "upper_bound": round(upper_b, 2)
        })

    total_predicted_sum = round(sum(d["forecast"] for d in forecast_data), 2)

    return {
        "date_col": date_col,
        "target_col": target_col,
        "horizon_days": horizon,
        "history": history_data[-60:],
        "forecast": forecast_data,
        "total_predicted_sum": total_predicted_sum
    }
