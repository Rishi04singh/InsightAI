import pandas as pd
import numpy as np
from typing import Dict, Any, List

def audit_dataset(df: pd.DataFrame) -> Dict[str, Any]:
    """Generates a complete data quality health check audit."""
    total_rows = len(df)
    total_cols = len(df.columns)
    
    if total_rows == 0:
        return {
            "total_rows": 0,
            "total_cols": total_cols,
            "quality_score": 0,
            "missing_total": 0,
            "duplicates_total": 0,
            "columns": []
        }
        
    column_audits = []
    total_missing_cells = int(df.isnull().sum().sum())
    total_cells = total_rows * total_cols
    duplicate_rows_count = int(df.duplicated().sum())
    
    for col in df.columns:
        series = df[col]
        missing_count = int(series.isnull().sum())
        missing_pct = round((missing_count / total_rows) * 100, 2)
        dtype = str(series.dtype)
        unique_count = int(series.nunique(dropna=True))
        
        # Outliers calculation for numeric columns using IQR
        outliers_count = 0
        if pd.api.types.is_numeric_dtype(series):
            clean_series = series.dropna()
            if len(clean_series) > 0:
                q1 = clean_series.quantile(0.25)
                q3 = clean_series.quantile(0.75)
                iqr = q3 - q1
                lower_bound = q1 - 1.5 * iqr
                upper_bound = q3 + 1.5 * iqr
                outliers_count = int(((clean_series < lower_bound) | (clean_series > upper_bound)).sum())

        column_audits.append({
            "name": str(col),
            "dtype": dtype,
            "missing_count": missing_count,
            "missing_pct": missing_pct,
            "unique_count": unique_count,
            "outliers_count": outliers_count,
            "sample_values": series.dropna().head(3).astype(str).tolist()
        })
        
    # Quality Score calculation (100 - penalties)
    missing_penalty = (total_missing_cells / max(total_cells, 1)) * 40
    duplicate_penalty = (duplicate_rows_count / max(total_rows, 1)) * 30
    quality_score = max(0, min(100, round(100 - missing_penalty - duplicate_penalty, 1)))
    
    return {
        "total_rows": total_rows,
        "total_cols": total_cols,
        "quality_score": quality_score,
        "missing_total": total_missing_cells,
        "duplicates_total": duplicate_rows_count,
        "columns": column_audits
    }

def clean_dataset(df: pd.DataFrame, options: Dict[str, Any]) -> Dict[str, Any]:
    """Applies 1-click and targeted cleaning operations on pandas DataFrame."""
    cleaned_df = df.copy()
    logs = []
    
    # 1. Remove Duplicates
    if options.get("remove_duplicates", True):
        initial_count = len(cleaned_df)
        cleaned_df = cleaned_df.drop_duplicates()
        removed = initial_count - len(cleaned_df)
        if removed > 0:
            logs.append(f"Removed {removed} duplicate row(s).")

    # 2. Rename columns to clean snake_case
    if options.get("rename_columns", True):
        new_cols = {col: str(col).strip().lower().replace(" ", "_").replace("-", "_") for col in cleaned_df.columns}
        cleaned_df = cleaned_df.rename(columns=new_cols)
        logs.append("Cleaned column headers to snake_case format.")

    # 3. Fill Missing Values
    fill_strategy = options.get("fill_missing", "auto") # auto, mean, median, mode, drop
    for col in cleaned_df.columns:
        if cleaned_df[col].isnull().sum() > 0:
            if fill_strategy == "drop":
                cleaned_df = cleaned_df.dropna(subset=[col])
                logs.append(f"Dropped rows with missing values in column '{col}'.")
            elif pd.api.types.is_numeric_dtype(cleaned_df[col]):
                if fill_strategy in ["median", "auto"]:
                    val = cleaned_df[col].median()
                    cleaned_df[col] = cleaned_df[col].fillna(val)
                    logs.append(f"Imputed missing numeric values in '{col}' with median ({round(val, 2)}).")
                elif fill_strategy == "mean":
                    val = cleaned_df[col].mean()
                    cleaned_df[col] = cleaned_df[col].fillna(val)
                    logs.append(f"Imputed missing numeric values in '{col}' with mean ({round(val, 2)}).")
            else:
                # Categorical / string
                mode_vals = cleaned_df[col].mode()
                val = mode_vals.iloc[0] if len(mode_vals) > 0 else "Unknown"
                cleaned_df[col] = cleaned_df[col].fillna(val)
                logs.append(f"Imputed missing categorical values in '{col}' with mode ('{val}').")

    # 4. Data Type Conversions
    if options.get("convert_types", True):
        for col in cleaned_df.columns:
            if cleaned_df[col].dtype == 'object':
                # Try converting to numeric first
                try:
                    numeric_converted = pd.to_numeric(cleaned_df[col])
                    cleaned_df[col] = numeric_converted
                    logs.append(f"Converted '{col}' to numeric format.")
                except Exception:
                    # Try datetime conversion
                    try:
                        datetime_converted = pd.to_datetime(cleaned_df[col])
                        cleaned_df[col] = datetime_converted
                        logs.append(f"Parsed '{col}' as ISO datetime format.")
                    except Exception:
                        pass

    # 5. Handle Outliers (IQR Clip)
    if options.get("handle_outliers", "iqr_clip") == "iqr_clip":
        numeric_cols = cleaned_df.select_dtypes(include=[np.number]).columns
        outliers_clipped = 0
        for col in numeric_cols:
            q1 = cleaned_df[col].quantile(0.25)
            q3 = cleaned_df[col].quantile(0.75)
            iqr = q3 - q1
            lower_bound = q1 - 1.5 * iqr
            upper_bound = q3 + 1.5 * iqr
            
            mask = (cleaned_df[col] < lower_bound) | (cleaned_df[col] > upper_bound)
            clipped_count = int(mask.sum())
            if clipped_count > 0:
                cleaned_df[col] = np.clip(cleaned_df[col], lower_bound, upper_bound)
                outliers_clipped += clipped_count
                logs.append(f"Clipped {clipped_count} outlier(s) in numeric column '{col}'.")

    # Final post audit
    new_audit = audit_dataset(cleaned_df)
    
    return {
        "cleaned_df": cleaned_df,
        "logs": logs,
        "audit": new_audit
    }
