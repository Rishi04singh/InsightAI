import os
import io
import uuid
import json
import pandas as pd
from typing import Dict, Any, Optional, List
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Response
from pydantic import BaseModel

from backend.app.services.cleaner import audit_dataset, clean_dataset
from backend.app.services.visualizer import recommend_charts, generate_chart_data, generate_ai_dashboard_payload
from backend.app.services.ml_engine import train_automl, predict_single
from backend.app.services.forecaster import generate_forecast
from backend.app.services.anomaly_engine import detect_anomalies
from backend.app.core.ai_agent import generate_insights_with_ai, chat_with_data_ai
from backend.app.services.sql_py_gen import generate_sql_query, generate_python_script, generate_ai_dashboard
from backend.app.services.report_generator import generate_pdf_report, generate_pptx_report, generate_excel_summary

router = APIRouter()

# In-memory storage for active working datasets
DATASETS_STORE: Dict[str, pd.DataFrame] = {}

class CleanOptionsModel(BaseModel):
    dataset_id: str
    remove_duplicates: bool = True
    fill_missing: str = "auto"
    convert_types: bool = True
    handle_outliers: str = "iqr_clip"
    rename_columns: bool = True

class VisualizeRequestModel(BaseModel):
    dataset_id: str
    chart_config: Optional[Dict[str, Any]] = None

class ChatRequestModel(BaseModel):
    dataset_id: str
    query: str
    api_key: Optional[str] = None

class InsightsRequestModel(BaseModel):
    dataset_id: str
    language: str = "English"
    api_key: Optional[str] = None

class MLTrainRequestModel(BaseModel):
    dataset_id: str
    target_col: str
    algorithm: str = "auto"

class MLPredictRequestModel(BaseModel):
    model_id: str
    input_features: Dict[str, Any]

class ForecastRequestModel(BaseModel):
    dataset_id: str
    date_col: str
    target_col: str
    horizon: int = 30

class AnomalyRequestModel(BaseModel):
    dataset_id: str
    contamination: float = 0.05

class ReportRequestModel(BaseModel):
    dataset_id: str
    format: str = "pdf" # pdf, pptx, excel
    title: str = "InsightAI Analytics Report"
    api_key: Optional[str] = None

class ToolSQLRequestModel(BaseModel):
    query: str
    schema_info: str
    api_key: Optional[str] = None

class ToolPythonRequestModel(BaseModel):
    query: str
    columns: List[str]
    api_key: Optional[str] = None

class ToolDashboardRequestModel(BaseModel):
    query: str
    columns: List[str]
    api_key: Optional[str] = None

# Helper to get df
def get_df_by_id(dataset_id: str) -> pd.DataFrame:
    if dataset_id not in DATASETS_STORE:
        raise HTTPException(status_code=404, detail=f"Dataset '{dataset_id}' not found in active session.")
    return DATASETS_STORE[dataset_id]


@router.post("/upload")
async def upload_dataset(files: List[UploadFile] = File(...)):
    """Uploads single or multiple CSV, Excel, or JSON datasets, storing each file as an individual dataset and offering a merged view."""
    try:
        dfs = []
        file_sources = []
        filenames = []
        
        for file in files:
            contents = await file.read()
            filename = file.filename.lower()
            filenames.append(file.filename)
            
            if filename.endswith(".csv"):
                df_item = pd.read_csv(io.BytesIO(contents))
            elif filename.endswith(".xlsx") or filename.endswith(".xls"):
                df_item = pd.read_excel(io.BytesIO(contents))
            elif filename.endswith(".json"):
                df_item = pd.read_json(io.BytesIO(contents))
            else:
                continue
                
            df_item["source_file"] = file.filename
            sub_id = str(uuid.uuid4())[:8]
            DATASETS_STORE[sub_id] = df_item
            
            sub_audit = audit_dataset(df_item)
            sub_head = df_item.head(10).fillna("").to_dict(orient="records")
            
            file_sources.append({
                "dataset_id": sub_id,
                "filename": file.filename,
                "rows": len(df_item),
                "cols": len(df_item.columns),
                "audit": sub_audit,
                "columns": list(df_item.columns),
                "head": sub_head
            })
            dfs.append(df_item)
            
        if not dfs:
            raise HTTPException(status_code=400, detail="Unsupported file format. Please upload CSV, Excel, or JSON.")
            
        # Default primary active dataset is the first uploaded file
        primary_source = file_sources[0]
        primary_id = primary_source["dataset_id"]

        # Also create a merged bundle dataset if multiple files uploaded
        if len(dfs) > 1:
            try:
                merged_df = pd.concat(dfs, ignore_index=True)
                bundle_id = str(uuid.uuid4())[:8]
                DATASETS_STORE[bundle_id] = merged_df
                bundle_audit = audit_dataset(merged_df)
                bundle_head = merged_df.head(10).fillna("").to_dict(orient="records")
                file_sources.insert(0, {
                    "dataset_id": bundle_id,
                    "filename": f"All Merged ({len(dfs)} Files)",
                    "rows": len(merged_df),
                    "cols": len(merged_df.columns),
                    "audit": bundle_audit,
                    "columns": list(merged_df.columns),
                    "head": bundle_head
                })
            except Exception:
                pass
                
        return {
            "dataset_id": primary_id,
            "filename": primary_source["filename"],
            "file_count": len(dfs),
            "file_sources": file_sources,
            "audit": primary_source["audit"],
            "columns": primary_source["columns"],
            "head": primary_source["head"]
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process dataset file: {str(e)}")


@router.post("/clean")
async def clean_dataset_endpoint(payload: CleanOptionsModel):
    """Executes targeted or 1-click AI dataset cleaning."""
    df = get_df_by_id(payload.dataset_id)
    options = payload.dict()
    
    res = clean_dataset(df, options)
    cleaned_df = res["cleaned_df"]
    
    # Store cleaned version back
    DATASETS_STORE[payload.dataset_id] = cleaned_df
    
    return {
        "dataset_id": payload.dataset_id,
        "logs": res["logs"],
        "audit": res["audit"],
        "columns": list(cleaned_df.columns),
        "head": cleaned_df.head(10).fillna("").to_dict(orient="records")
    }


@router.post("/visualize")
async def visualize_endpoint(payload: VisualizeRequestModel):
    """Returns AI chart recommendations or generates custom chart data."""
    df = get_df_by_id(payload.dataset_id)
    
    recommendations = recommend_charts(df)
    
    chart_payload = None
    if payload.chart_config:
        chart_payload = generate_chart_data(df, payload.chart_config)
    elif recommendations:
        # Default first recommendation chart data
        first_rec = recommendations[0]
        chart_payload = generate_chart_data(df, first_rec)
        
    return {
        "dataset_id": payload.dataset_id,
        "recommendations": recommendations,
        "active_chart": chart_payload
    }


@router.post("/chat")
async def chat_with_data_endpoint(payload: ChatRequestModel):
    """Natural Language 'Chat With Your Data' endpoint."""
    df = get_df_by_id(payload.dataset_id)
    res = chat_with_data_ai(df, payload.query, payload.api_key)
    
    return {
        "answer": res.get("answer"),
        "python_code": res.get("python_code"),
        "chart": res.get("chart", None)
    }


@router.post("/insights")
async def insights_endpoint(payload: InsightsRequestModel):
    """Generates automated AI Business Insights & Executive Storytelling."""
    df = get_df_by_id(payload.dataset_id)
    summary_str = f"Dataset size: {len(df)} rows, {len(df.columns)} columns. Numerical metrics:\n{df.describe().to_string()}"
    
    insights = generate_insights_with_ai(summary_str, payload.api_key, payload.language)
    return insights


@router.post("/ml/train")
async def train_ml_endpoint(payload: MLTrainRequestModel):
    """Trains AutoML classification or regression model."""
    df = get_df_by_id(payload.dataset_id)
    res = train_automl(df, payload.target_col, payload.algorithm)
    if "error" in res:
        raise HTTPException(status_code=400, detail=res["error"])
    return res


@router.post("/ml/predict")
async def predict_ml_endpoint(payload: MLPredictRequestModel):
    """Single runtime sandbox prediction endpoint."""
    res = predict_single(payload.model_id, payload.input_features)
    if "error" in res:
        raise HTTPException(status_code=400, detail=res["error"])
    return res


@router.post("/forecast")
async def forecast_endpoint(payload: ForecastRequestModel):
    """Time-series forecasting endpoint."""
    df = get_df_by_id(payload.dataset_id)
    res = generate_forecast(df, payload.date_col, payload.target_col, payload.horizon)
    if "error" in res:
        raise HTTPException(status_code=400, detail=res["error"])
    return res


@router.post("/anomalies")
async def anomalies_endpoint(payload: AnomalyRequestModel):
    """Anomaly & fraud detection endpoint using Isolation Forest."""
    df = get_df_by_id(payload.dataset_id)
    res = detect_anomalies(df, payload.contamination)
    if "error" in res:
        raise HTTPException(status_code=400, detail=res["error"])
    return res


@router.post("/reports/generate")
async def generate_report_endpoint(payload: ReportRequestModel):
    """Exports dataset analytical report as downloadable PDF, PPTX, or Excel file."""
    df = get_df_by_id(payload.dataset_id)
    audit = audit_dataset(df)
    
    summary_str = f"Dataset with {len(df)} rows and {len(df.columns)} columns."
    insights = generate_insights_with_ai(summary_str, payload.api_key)
    
    if payload.format == "pdf":
        pdf_bytes = generate_pdf_report(insights, payload.title)
        return Response(content=pdf_bytes, media_type="application/pdf", headers={"Content-Disposition": "attachment; filename=insight_ai_report.pdf"})
    elif payload.format == "pptx":
        pptx_bytes = generate_pptx_report(insights, payload.title)
        return Response(content=pptx_bytes, media_type="application/vnd.openxmlformats-officedocument.presentationml.presentation", headers={"Content-Disposition": "attachment; filename=insight_ai_presentation.pptx"})
    elif payload.format == "excel":
        excel_bytes = generate_excel_summary(df, audit)
        return Response(content=excel_bytes, media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", headers={"Content-Disposition": "attachment; filename=insight_ai_summary.xlsx"})
    else:
        raise HTTPException(status_code=400, detail="Invalid report format. Choose 'pdf', 'pptx', or 'excel'.")


@router.post("/tools/sql")
async def tool_sql_endpoint(payload: ToolSQLRequestModel):
    return generate_sql_query(payload.query, payload.schema_info, payload.api_key)


@router.post("/tools/python")
async def tool_python_endpoint(payload: ToolPythonRequestModel):
    return generate_python_script(payload.query, payload.columns, payload.api_key)


@router.post("/tools/dashboard")
async def tool_dashboard_endpoint(payload: ToolDashboardRequestModel):
    return generate_ai_dashboard(payload.query, payload.columns, payload.api_key)


class DashboardAnalyzeRequestModel(BaseModel):
    dataset_id: str

@router.post("/dashboard/analyze")
async def analyze_dashboard_endpoint(payload: DashboardAnalyzeRequestModel):
    """Generates an analyzed executive dashboard with KPIs, charts, and insights."""
    df = get_df_by_id(payload.dataset_id)
    return generate_ai_dashboard_payload(df)

