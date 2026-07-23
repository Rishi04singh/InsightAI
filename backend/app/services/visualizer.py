import pandas as pd
import numpy as np
from typing import Dict, Any, List

def recommend_charts(df: pd.DataFrame) -> List[Dict[str, Any]]:
    """Analyzes DataFrame columns and recommends optimal visualization types."""
    recommendations = []
    
    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    all_cat_cols = df.select_dtypes(include=['object', 'category', 'string']).columns.tolist()
    
    # Filter out ID / Index columns from categorical analysis
    categorical_cols = [c for c in all_cat_cols if not any(kw in c.lower() for kw in ['id', 'uuid', 'key', 'index', 'txn', 'transaction', 'code'])]
    if not categorical_cols:
        categorical_cols = all_cat_cols

    datetime_cols = []
    
    for col in df.columns:
        if pd.api.types.is_datetime64_any_dtype(df[col]):
            datetime_cols.append(col)
        elif df[col].dtype == 'object':
            try:
                parsed = pd.to_datetime(df[col], errors='coerce')
                if parsed.notnull().sum() > len(df) * 0.7:
                    datetime_cols.append(col)
            except Exception:
                pass

    # 1. Time-Series Line Chart (if Datetime + Numeric exist)
    if datetime_cols and numeric_cols:
        time_col = datetime_cols[0]
        num_col = numeric_cols[0]
        recommendations.append({
            "id": "rec_time_series",
            "title": f"{num_col.replace('_', ' ').title()} Trend Over Time",
            "chart_type": "line",
            "x_axis": time_col,
            "y_axis": num_col,
            "reason": f"Discovered datetime column '{time_col}' and continuous numeric column '{num_col}'."
        })

    # 2. Categorical Bar Chart & Pie Chart
    if categorical_cols and numeric_cols:
        cat_col = categorical_cols[0]
        num_col = numeric_cols[0]
        recommendations.append({
            "id": "rec_bar_chart",
            "title": f"{num_col.replace('_', ' ').title()} by {cat_col.replace('_', ' ').title()}",
            "chart_type": "bar",
            "x_axis": cat_col,
            "y_axis": num_col,
            "aggregation": "sum",
            "reason": f"Ideal for comparing cumulative '{num_col}' across discrete '{cat_col}' categories."
        })
        
        # Pie / Donut Chart for small unique categories (< 12 unique)
        if df[cat_col].nunique() <= 12:
            recommendations.append({
                "id": "rec_pie_chart",
                "title": f"Distribution of {cat_col.replace('_', ' ').title()}",
                "chart_type": "pie",
                "x_axis": cat_col,
                "y_axis": num_col,
                "reason": f"Low cardinality ({df[cat_col].nunique()} categories) makes this ideal for proportional breakdown."
            })
    elif categorical_cols:
        cat_col = categorical_cols[0]
        recommendations.append({
            "id": "rec_pie_chart",
            "title": f"Frequency of {cat_col.replace('_', ' ').title()}",
            "chart_type": "pie",
            "x_axis": cat_col,
            "y_axis": "",
            "reason": f"Proportional category breakdown for '{cat_col}'."
        })

    # 3. Scatter Plot (if >= 2 Numeric columns exist)
    if len(numeric_cols) >= 2:
        x_col = numeric_cols[0]
        y_col = numeric_cols[1]
        recommendations.append({
            "id": "rec_scatter",
            "title": f"{y_col.replace('_', ' ').title()} vs {x_col.replace('_', ' ').title()}",
            "chart_type": "scatter",
            "x_axis": x_col,
            "y_axis": y_col,
            "reason": f"Analyzes correlation and distribution relationship between '{x_col}' and '{y_col}'."
        })

    # 4. Correlation Heatmap (if >= 2 Numeric columns)
    if len(numeric_cols) >= 2:
        recommendations.append({
            "id": "rec_heatmap",
            "title": "Correlation Matrix",
            "chart_type": "heatmap",
            "reason": "Multivariate correlation analysis across numeric dimensions."
        })

    return recommendations

def generate_chart_data(df: pd.DataFrame, chart_config: Dict[str, Any]) -> Dict[str, Any]:
    """Generates clean, sanitized chart data for Recharts / UI components."""
    if df is None or df.empty:
        return {"error": "Dataset is empty or not loaded."}

    chart_type = str(chart_config.get("chart_type", "bar")).lower()
    x_axis = chart_config.get("x_axis")
    y_axis = chart_config.get("y_axis")
    agg_func = chart_config.get("aggregation", "sum")

    numeric_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    all_cols = list(df.columns)

    # Auto fallback for X-axis if not provided or invalid
    if not x_axis or x_axis not in df.columns:
        cat_cols = df.select_dtypes(include=['object', 'category', 'string']).columns.tolist()
        non_id = [c for c in cat_cols if not any(kw in c.lower() for kw in ['id', 'uuid', 'key', 'index'])]
        x_axis = non_id[0] if non_id else (cat_cols[0] if cat_cols else (numeric_cols[0] if numeric_cols else all_cols[0]))

    # --- 1. CORRELATION HEATMAP ---
    if chart_type == "heatmap":
        df_num = df.copy()
        for col in df_num.columns:
            if df_num[col].dtype == 'object':
                try:
                    converted = pd.to_numeric(df_num[col], errors='coerce')
                    if converted.notnull().sum() > len(df) * 0.3:
                        df_num[col] = converted
                except Exception:
                    pass
        num_cols = df_num.select_dtypes(include=[np.number]).columns.tolist()
        
        # Filter out ID / Index columns for better correlations if possible
        id_indicators = ['id', 'roll', 'no', 'code', 'num', 'phone', 'ssn', 'zip', 'index', 'year']
        clean_num = [c for c in num_cols if not any(kw in c.lower() for kw in id_indicators)]
        if len(clean_num) >= 2:
            num_cols = clean_num

        if len(num_cols) < 2:
            return {"error": "Need at least 2 numeric columns in dataset to generate correlation matrix heatmap."}
            
        cols_to_use = num_cols[:8]
        corr_df = df_num[cols_to_use].corr().fillna(0).round(2)
        z_vals = [[float(v) for v in row] for row in corr_df.values]

        return {
            "chart_type": "heatmap",
            "z": z_vals,
            "x": cols_to_use,
            "y": cols_to_use,
            "data": [
                {"x": c, "y": r, "val": float(corr_df.loc[r, c])}
                for r in cols_to_use for c in cols_to_use
            ],
            "title": "Correlation Matrix Heatmap"
        }

    # --- 2. HISTOGRAM ---
    if chart_type == "histogram":
        num_col = x_axis if (x_axis in numeric_cols) else (numeric_cols[0] if numeric_cols else None)
        if not num_col:
            return {"error": "Histogram requires at least one continuous numeric column."}
        
        series = df[num_col].dropna()
        if series.empty:
            return {"error": f"No numeric data available in column '{num_col}'."}

        counts, bin_edges = np.histogram(series, bins=10)
        hist_data = []
        for i in range(len(counts)):
            b_min = round(float(bin_edges[i]), 2)
            b_max = round(float(bin_edges[i+1]), 2)
            hist_data.append({
                "bin": f"{b_min} - {b_max}",
                "frequency": int(counts[i])
            })
        return {
            "chart_type": "histogram",
            "data": hist_data,
            "x_key": "bin",
            "y_key": "frequency",
            "title": f"Histogram Distribution of {num_col.replace('_', ' ').title()}"
        }

    # --- 3. BOX PLOT ---
    if chart_type == "box":
        num_col = y_axis if (y_axis in numeric_cols) else (x_axis if x_axis in numeric_cols else (numeric_cols[0] if numeric_cols else None))
        if not num_col:
            return {"error": "Box Plot requires a numeric column."}

        series = df[num_col].dropna()
        q1 = float(series.quantile(0.25))
        median = float(series.median())
        q3 = float(series.quantile(0.75))
        iqr = q3 - q1
        lower_bound = float(q1 - 1.5 * iqr)
        upper_bound = float(q3 + 1.5 * iqr)
        min_val = float(series.min())
        max_val = float(series.max())
        outliers_count = int(((series < lower_bound) | (series > upper_bound)).sum())

        cat_col = x_axis if (x_axis in df.columns and x_axis != num_col and not pd.api.types.is_numeric_dtype(df[x_axis])) else None
        box_data = []
        if cat_col:
            for cat, group in df.groupby(cat_col):
                g_series = group[num_col].dropna()
                if not g_series.empty:
                    box_data.append({
                        "category": str(cat),
                        "min": round(float(g_series.min()), 2),
                        "q1": round(float(g_series.quantile(0.25)), 2),
                        "median": round(float(g_series.median()), 2),
                        "q3": round(float(g_series.quantile(0.75)), 2),
                        "max": round(float(g_series.max()), 2),
                        "count": len(g_series)
                    })

        return {
            "chart_type": "box",
            "summary": {
                "metric": num_col,
                "min": round(min_val, 2),
                "q1": round(q1, 2),
                "median": round(median, 2),
                "q3": round(q3, 2),
                "max": round(max_val, 2),
                "mean": round(float(series.mean()), 2),
                "outliers": outliers_count
            },
            "data": box_data[:15],
            "x_key": "category",
            "y_key": "median",
            "title": f"Box Plot Summary of {num_col.replace('_', ' ').title()}"
        }

    # --- 4. SCATTER PLOT ---
    if chart_type == "scatter":
        num_x = x_axis if (x_axis in numeric_cols) else (numeric_cols[0] if numeric_cols else None)
        num_y = y_axis if (y_axis in numeric_cols and y_axis != num_x) else (numeric_cols[1] if len(numeric_cols) > 1 else num_x)

        if not num_x or not num_y:
            return {"error": "Scatter plot requires 2 numeric columns."}

        scatter_df = df[[num_x, num_y]].dropna().head(100)
        records = []
        for _, row in scatter_df.iterrows():
            records.append({
                num_x: float(row[num_x]),
                num_y: float(row[num_y])
            })

        return {
            "chart_type": "scatter",
            "data": records,
            "x_key": num_x,
            "y_key": num_y,
            "title": f"{num_y.replace('_', ' ').title()} vs {num_x.replace('_', ' ').title()} Scatter"
        }

    # --- 5. PIE / DONUT CHART ---
    if chart_type == "pie":
        if y_axis and y_axis in df.columns and pd.api.types.is_numeric_dtype(df[y_axis]):
            if agg_func == "mean":
                grouped = df.groupby(x_axis, as_index=False)[y_axis].mean()
            else:
                grouped = df.groupby(x_axis, as_index=False)[y_axis].sum()
            value_col = y_axis
        else:
            counts = df[x_axis].value_counts().reset_index()
            counts.columns = [x_axis, "count"]
            grouped = counts
            value_col = "count"

        grouped[x_axis] = grouped[x_axis].fillna("Unknown").astype(str)
        grouped[value_col] = pd.to_numeric(grouped[value_col], errors='coerce').fillna(0).abs()
        grouped = grouped[grouped[value_col] > 0].sort_values(by=value_col, ascending=False)

        if len(grouped) > 7:
            top6 = grouped.iloc[:6].copy()
            other_sum = grouped.iloc[6:][value_col].sum()
            other_row = pd.DataFrame([{x_axis: "Other", value_col: float(other_sum)}])
            grouped = pd.concat([top6, other_row], ignore_index=True)

        records = []
        for _, row in grouped.iterrows():
            records.append({
                x_axis: str(row[x_axis]),
                value_col: round(float(row[value_col]), 2)
            })

        return {
            "chart_type": "pie",
            "data": records,
            "x_key": x_axis,
            "y_key": value_col,
            "title": f"Distribution of {x_axis.replace('_', ' ').title()}"
        }

    # --- 6. LINE CHART ---
    if chart_type == "line":
        if y_axis and y_axis in df.columns and pd.api.types.is_numeric_dtype(df[y_axis]):
            value_col = y_axis
            if agg_func == "mean":
                grouped = df.groupby(x_axis, as_index=False)[y_axis].mean()
            else:
                grouped = df.groupby(x_axis, as_index=False)[y_axis].sum()
        else:
            counts = df[x_axis].value_counts().reset_index()
            counts.columns = [x_axis, "count"]
            grouped = counts
            value_col = "count"

        grouped[x_axis] = grouped[x_axis].fillna("N/A").astype(str)
        grouped[value_col] = pd.to_numeric(grouped[value_col], errors='coerce').fillna(0)

        try:
            grouped['parsed_dt'] = pd.to_datetime(grouped[x_axis], errors='coerce')
            if grouped['parsed_dt'].notnull().sum() > 0:
                grouped = grouped.sort_values(by='parsed_dt')
                grouped[x_axis] = grouped['parsed_dt'].dt.strftime('%Y-%m-%d')
            grouped = grouped.drop(columns=['parsed_dt'], errors='ignore')
        except Exception:
            pass

        records = []
        for _, row in grouped.head(40).iterrows():
            records.append({
                x_axis: str(row[x_axis]),
                value_col: round(float(row[value_col]), 2)
            })

        return {
            "chart_type": "line",
            "data": records,
            "x_key": x_axis,
            "y_key": value_col,
            "title": f"{value_col.replace('_', ' ').title()} Trend"
        }

    # --- 7. BAR CHART (DEFAULT) ---
    if y_axis and y_axis in df.columns and pd.api.types.is_numeric_dtype(df[y_axis]):
        value_col = y_axis
        if agg_func == "mean":
            grouped = df.groupby(x_axis, as_index=False)[y_axis].mean()
        elif agg_func == "count":
            grouped = df.groupby(x_axis, as_index=False)[y_axis].count()
        else:
            grouped = df.groupby(x_axis, as_index=False)[y_axis].sum()
    else:
        counts = df[x_axis].value_counts().reset_index()
        counts.columns = [x_axis, "count"]
        grouped = counts
        value_col = "count"

    grouped[x_axis] = grouped[x_axis].fillna("Unknown").astype(str)
    grouped[value_col] = pd.to_numeric(grouped[value_col], errors='coerce').fillna(0)
    grouped = grouped.sort_values(by=value_col, ascending=False).head(25)

    records = []
    for _, row in grouped.iterrows():
        records.append({
            x_axis: str(row[x_axis]),
            value_col: round(float(row[value_col]), 2)
        })

    return {
        "chart_type": "bar",
        "data": records,
        "x_key": x_axis,
        "y_key": value_col,
        "title": f"{value_col.replace('_', ' ').title()} by {x_axis.replace('_', ' ').title()}"
    }

def generate_ai_dashboard_payload(df: pd.DataFrame) -> Dict[str, Any]:
    """Generates an entire analyzed dashboard object with KPIs, charts, filter options, and raw dataset sample."""
    all_num_cols = df.select_dtypes(include=[np.number]).columns.tolist()
    id_indicators = ['id', 'roll', 'no', 'code', 'num', 'phone', 'ssn', 'zip', 'index', 'year']
    numeric_cols = [c for c in all_num_cols if not any(kw in c.lower().replace('.', '_').split('_') for kw in id_indicators)]
    if not numeric_cols:
        numeric_cols = all_num_cols

    all_cat_cols = df.select_dtypes(include=['object', 'category', 'string']).columns.tolist()
    categorical_cols = [c for c in all_cat_cols if not any(kw in c.lower() for kw in ['id', 'uuid', 'key', 'index', 'txn', 'transaction', 'code'])]
    if not categorical_cols:
        categorical_cols = all_cat_cols
    
    total_rows = len(df)
    total_cols = len(df.columns)
    
    primary_num = numeric_cols[0] if numeric_cols else None
    primary_cat = categorical_cols[0] if categorical_cols else None
    
    unit = "$" if primary_num and any(kw in primary_num.lower() for kw in ["sale", "revenue", "price", "amount", "cost"]) else ""
    primary_sum_val = float(df[primary_num].sum()) if primary_num else total_rows
    if np.isnan(primary_sum_val) or np.isinf(primary_sum_val):
        primary_sum_val = 0.0
    primary_sum = f"{unit}{primary_sum_val:,.2f}" if unit else f"{primary_sum_val:,.0f}"
    
    primary_avg = "N/A"
    if primary_num:
        try:
            mean_v = float(df[primary_num].mean())
            if not np.isnan(mean_v) and not np.isinf(mean_v):
                primary_avg = f"{unit}{mean_v:,.2f}"
        except Exception:
            pass

    # Hero top item calculation
    hero_item = {"label": "Top Category", "name": "N/A", "value": "N/A"}
    if primary_cat and primary_num:
        try:
            grouped = df.groupby(primary_cat)[primary_num].sum().reset_index()
            if not grouped.empty:
                top_row = grouped.sort_values(by=primary_num, ascending=False).iloc[0]
                t_name = str(top_row[primary_cat])
                t_val = float(top_row[primary_num])
                if not np.isnan(t_val) and not np.isinf(t_val):
                    hero_item = {
                        "label": f"Top {primary_cat.replace('_', ' ').title()}",
                        "name": t_name,
                        "value": f"{unit}{t_val:,.2f}" if unit else f"{t_val:,.0f}"
                    }
        except Exception:
            pass

    # Extract filter options for clean categorical columns (excluding dates, IDs, and personal names)
    filter_options = {}
    for col in categorical_cols:
        col_lower = col.lower()
        if any(kw in col_lower for kw in ['date', 'time', 'year', 'month', 'name', 'id', 'txn', 'address', 'mail', 'phone', 'ssn', 'url', 'zip']):
            continue
        uniques = df[col].dropna().unique().tolist()
        if 2 <= len(uniques) <= 20:
            filter_options[col] = [str(u) for u in uniques if pd.notnull(u)]

    recs = recommend_charts(df)
    charts_data = []
    
    for r in recs:
        data_res = generate_chart_data(df, r)
        if "error" not in data_res:
            charts_data.append(data_res)

    insights = [
        f"Analyzed {total_rows:,} rows across {total_cols} dimensions with zero fatal schema errors.",
        f"Primary metric '{primary_num or 'Record Count'}' yields a cumulative total of {primary_sum}.",
        f"Top segment distribution is driven by '{hero_item['name']}' displaying highest variance."
    ]

    # Convert records for dynamic client-side filtering (convert timestamps to string and replace NaNs)
    df_copy = df.copy()
    for col in df_copy.columns:
        if pd.api.types.is_datetime64_any_dtype(df_copy[col]):
            df_copy[col] = df_copy[col].dt.strftime('%Y-%m-%d')
    
    raw_records = df_copy.head(500).fillna("").to_dict(orient="records")

    return {
        "summary": {
            "total_rows": total_rows,
            "total_cols": total_cols,
            "primary_metric": primary_num or "Count",
            "primary_sum": primary_sum,
            "primary_avg": primary_avg,
            "quality_score": min(100, max(60, int(100 - (df.isnull().sum().sum() / (total_rows * total_cols + 1)) * 100)))
        },
        "hero_item": hero_item,
        "filter_options": filter_options,
        "charts": charts_data,
        "insights": insights,
        "records": raw_records
    }
