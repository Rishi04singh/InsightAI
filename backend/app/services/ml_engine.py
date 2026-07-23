import pandas as pd
import numpy as np
from typing import Dict, Any, List, Tuple
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.metrics import (
    accuracy_score, precision_score, recall_score, f1_score,
    r2_score, mean_squared_error, confusion_matrix, roc_curve, auc
)
from sklearn.ensemble import RandomForestClassifier, RandomForestRegressor
from sklearn.linear_model import LogisticRegression, LinearRegression

try:
    from xgboost import XGBClassifier, XGBRegressor
    HAS_XGB = True
except Exception:
    HAS_XGB = False

try:
    from lightgbm import LGBMClassifier, LGBMRegressor
    HAS_LGBM = True
except Exception:
    HAS_LGBM = False

# Global in-memory storage for active trained models
TRAINED_MODELS_CACHE = {}

def detect_problem_type(df: pd.DataFrame, target_col: str) -> str:
    """Detects whether problem is 'classification' or 'regression'."""
    series = df[target_col].dropna()
    unique_vals = series.nunique()
    
    if pd.api.types.is_numeric_dtype(series) and unique_vals > 15:
        return "regression"
    else:
        return "classification"

def train_automl(df: pd.DataFrame, target_col: str, algorithm: str = "auto") -> Dict[str, Any]:
    """Trains AutoML pipeline, evaluates metrics, and generates diagnostic charts."""
    if target_col not in df.columns:
        return {"error": f"Target column '{target_col}' not found in dataset."}
        
    df_clean = df.copy().dropna(subset=[target_col])
    if len(df_clean) < 10:
        return {"error": "Dataset must contain at least 10 valid rows for ML training."}
        
    problem_type = detect_problem_type(df_clean, target_col)
    
    # Feature engineering & encoding
    X = df_clean.drop(columns=[target_col])
    y = df_clean[target_col]
    
    # Drop high-cardinality ID columns or dates
    drop_cols = []
    for col in X.columns:
        if X[col].nunique() == len(X) or pd.api.types.is_datetime64_any_dtype(X[col]):
            drop_cols.append(col)
    if drop_cols:
        X = X.drop(columns=drop_cols)
        
    label_encoders = {}
    for col in X.columns:
        if X[col].dtype == 'object' or X[col].dtype.name == 'category':
            le = LabelEncoder()
            X[col] = le.fit_transform(X[col].astype(str))
            label_encoders[col] = le
        else:
            X[col] = X[col].fillna(X[col].median())

    # Encode target if classification
    target_encoder = None
    if problem_type == "classification":
        if y.dtype == 'object' or y.dtype.name == 'category':
            target_encoder = LabelEncoder()
            y = target_encoder.fit_transform(y.astype(str))
            
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Select algorithms based on problem type
    models_to_test = {}
    if problem_type == "classification":
        models_to_test["Random Forest"] = RandomForestClassifier(n_estimators=100, random_state=42)
        models_to_test["Logistic Regression"] = LogisticRegression(max_iter=500, random_state=42)
        if HAS_XGB:
            models_to_test["XGBoost"] = XGBClassifier(eval_metric='logloss', random_state=42)
        if HAS_LGBM:
            models_to_test["LightGBM"] = LGBMClassifier(random_state=42, verbose=-1)
    else:
        models_to_test["Random Forest"] = RandomForestRegressor(n_estimators=100, random_state=42)
        models_to_test["Linear Regression"] = LinearRegression()
        if HAS_XGB:
            models_to_test["XGBoost"] = XGBRegressor(random_state=42)
        if HAS_LGBM:
            models_to_test["LightGBM"] = LGBMRegressor(random_state=42, verbose=-1)

    if algorithm != "auto" and algorithm in models_to_test:
        chosen_name = algorithm
    else:
        chosen_name = "Random Forest"

    model = models_to_test[chosen_name]
    model.fit(X_train, y_train)
    y_pred = model.predict(X_test)
    
    # Store trained model info in memory cache for runtime sandbox predictions
    model_id = f"model_{target_col}_{chosen_name.lower().replace(' ', '_')}"
    TRAINED_MODELS_CACHE[model_id] = {
        "model": model,
        "feature_names": list(X.columns),
        "label_encoders": label_encoders,
        "target_encoder": target_encoder,
        "problem_type": problem_type
    }

    # Evaluate metrics
    metrics = {}
    confusion_matrix_data = None
    roc_curve_data = None
    
    if problem_type == "classification":
        acc = float(accuracy_score(y_test, y_pred))
        prec = float(precision_score(y_test, y_pred, average='weighted', zero_division=0))
        rec = float(recall_score(y_test, y_pred, average='weighted', zero_division=0))
        f1 = float(f1_score(y_test, y_pred, average='weighted', zero_division=0))
        
        metrics = {
            "accuracy": round(acc, 4),
            "precision": round(prec, 4),
            "recall": round(rec, 4),
            "f1_score": round(f1, 4)
        }
        
        # Confusion matrix
        cm = confusion_matrix(y_test, y_pred)
        confusion_matrix_data = {
            "matrix": cm.tolist(),
            "labels": target_encoder.classes_.tolist() if target_encoder else [str(c) for c in np.unique(y)]
        }
        
        # ROC curve for binary classification
        if len(np.unique(y)) == 2 and hasattr(model, "predict_proba"):
            try:
                y_prob = model.predict_proba(X_test)[:, 1]
                fpr, tpr, _ = roc_curve(y_test, y_prob)
                roc_auc = float(auc(fpr, tpr))
                roc_curve_data = {
                    "fpr": [round(val, 4) for val in fpr.tolist()],
                    "tpr": [round(val, 4) for val in tpr.tolist()],
                    "auc": round(roc_auc, 4)
                }
            except Exception:
                pass
    else:
        r2 = float(r2_score(y_test, y_pred))
        rmse = float(np.sqrt(mean_squared_error(y_test, y_pred)))
        metrics = {
            "r2_score": round(r2, 4),
            "rmse": round(rmse, 4)
        }

    # Feature Importance
    feature_importance = []
    if hasattr(model, "feature_importances_"):
        importances = model.feature_importances_
        feature_importance = [
            {"feature": col, "importance": round(float(imp), 4)}
            for col, imp in zip(X.columns, importances)
        ]
        feature_importance.sort(key=lambda x: x["importance"], reverse=True)

    return {
        "model_id": model_id,
        "problem_type": problem_type,
        "algorithm": chosen_name,
        "target_col": target_col,
        "feature_cols": list(X.columns),
        "metrics": metrics,
        "confusion_matrix": confusion_matrix_data,
        "roc_curve": roc_curve_data,
        "feature_importance": feature_importance,
        "available_algorithms": list(models_to_test.keys())
    }

def predict_single(model_id: str, input_features: Dict[str, Any]) -> Dict[str, Any]:
    """Runs single instance prediction using cached trained ML model."""
    if model_id not in TRAINED_MODELS_CACHE:
        return {"error": f"Trained model '{model_id}' not found or expired."}
        
    model_data = TRAINED_MODELS_CACHE[model_id]
    model = model_data["model"]
    feature_names = model_data["feature_names"]
    encoders = model_data["label_encoders"]
    target_encoder = model_data["target_encoder"]
    problem_type = model_data["problem_type"]
    
    # Construct input row
    row_data = []
    for col in feature_names:
        val = input_features.get(col, 0)
        if col in encoders:
            try:
                val = encoders[col].transform([str(val)])[0]
            except Exception:
                val = 0
        row_data.append(float(val))
        
    df_row = np.array(row_data).reshape(1, -1)
    raw_pred = model.predict(df_row)[0]
    
    prediction_result = raw_pred
    if problem_type == "classification" and target_encoder is not None:
        prediction_result = target_encoder.inverse_transform([int(raw_pred)])[0]
    elif problem_type == "regression":
        prediction_result = round(float(raw_pred), 2)

    return {
        "model_id": model_id,
        "prediction": prediction_result,
        "problem_type": problem_type
    }
