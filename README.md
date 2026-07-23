# InsightAI – AI Business Intelligence & Data Analytics Platform

InsightAI is a full-stack, enterprise-grade AI Business Intelligence and Data Analytics platform. It enables non-technical users to upload raw datasets (CSV, Excel, JSON), receive instant automated data audits and 1-click AI data cleaning, generate interactive visualizations (Plotly & Recharts), ask natural language questions ("Chat With Your Data"), generate executive AI business insights & storytelling, train machine learning models (AutoML with XGBoost/LightGBM/Random Forest), perform time-series forecasting & anomaly detection, export comprehensive PDF/PPTX/Excel reports, and access an Admin control panel.

---

## 🌟 Key Features

1. **Authentication & Profile**: Email/Password login UI, Google Sign-In simulation, user profile & settings context.
2. **Dataset Upload & Health Audit**: Supports CSV, XLSX, XLS, and JSON formats with drag-and-drop support. Calculates Data Quality Scores (0-100%), missing value metrics, duplicates count, and outlier counts.
3. **1-Click AI Data Cleaning**: Auto duplicate removal, missing value imputation (Mean/Median/Mode), data type auto-conversion, header normalization, and IQR outlier clipping.
4. **Interactive Visualizations Studio**: Plotly and Recharts visualizations including Bar, Line, Pie, Scatter, Heatmap / Correlation Matrix, Box Plot, and Histogram charts with smart AI recommendations.
5. **Chat With Your Data & Voice Agent**: Ask questions in plain English or via browser microphone. Gemini API and Pandas execution engine return natural language answers with runnable code and charts.
6. **AI Business Insights & Storytelling**: Executive Business Summary, Key Findings, Important Trends, Bottlenecks/Problems, Growth Opportunities, and Recommendations with multilingual support (English, Spanish, French, German, Hindi, Chinese).
7. **AutoML Studio**: Auto-detects Classification vs Regression. Trains Random Forest, XGBoost, LightGBM, and Logistic/Linear Regression with live Confusion Matrices, Feature Importance rankings, and interactive sandbox predictions.
8. **Time-Series Forecasting Studio**: Predict future metrics (Sales, Profit, Revenue) for 7 days, 30 days, 90 days, or 12 months with 95% confidence bounds.
9. **Anomaly & Fraud Detection Engine**: Scikit-Learn Isolation Forest algorithm flags suspicious data points and abnormal records with severity risk scores.
10. **Report Generator**: Downloads publication-ready PDF reports, editable PowerPoint (.pptx) slide decks, and formatted Excel (.xlsx) summary workbooks.
11. **Bonus AI Developer Tools**: AI SQL Generator, AI Python Pandas Script Generator, and AI Dashboard Layout Generator.
12. **Admin Governance Panel**: User management table, API usage metrics, uploaded datasets catalog, and real-time audit logs.

---

## 🏗️ Architecture & Technology Stack

- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS + Framer Motion + Lucide Icons + Recharts / Plotly.js
- **Backend**: Python FastAPI + Uvicorn + Pandas + NumPy + Scikit-Learn + XGBoost + LightGBM + Statsmodels + ReportLab + `python-pptx` + `openpyxl`
- **AI LLM**: Google Gemini API (`google-genai`) with smart heuristic local fallbacks
- **Database & Persistence**: Convex Cloud Schema (`convex/schema.ts`) & Local State Cache

---

## 🚀 Quick Start Guide

### Prerequisites
- Node.js (v18+)
- Python (v3.9+)
- npm / npx

---

### Step 1: Start the Backend FastAPI Engine

1. Open a terminal in the root directory:
   ```bash
   python -m pip install -r backend/requirements.txt
   ```

2. Run the FastAPI server:
   ```bash
   python backend/run.py
   ```
   *The backend server will run at `http://127.0.0.1:8000`. Swagger API docs are available at `http://127.0.0.1:8000/docs`.*

---

### Step 2: Start the Next.js Frontend Application

1. Open a new terminal window in `frontend/`:
   ```bash
   cd frontend
   npm run dev
   ```

2. Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

---

### Step 3: Configure API Keys (Optional)

1. **Google Gemini API Key**: Click the **"Configure API Key"** button in the top navigation bar or set `GEMINI_API_KEY` in your environment.
2. **Convex Cloud Deployment**: Set `NEXT_PUBLIC_CONVEX_URL` in `frontend/.env.local` if syncing with live Convex cloud database.

---

## 🧪 Testing & Verification

Run the automated backend service test runner:
```bash
python -m backend.tests.test_api
```

---

## 📄 License
MIT License. Built for enterprise data analytics and business intelligence.
