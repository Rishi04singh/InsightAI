# 🚀 InsightAI – AI Business Intelligence & Data Analytics Platform

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js"/>
  <img src="https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi"/>
  <img src="https://img.shields.io/badge/Python-3.9+-3776AB?style=for-the-badge&logo=python"/>
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript"/>
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwind-css"/>
  <img src="https://img.shields.io/badge/Google-Gemini-4285F4?style=for-the-badge&logo=google"/>
  <img src="https://img.shields.io/badge/Convex-FF6B6B?style=for-the-badge"/>
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge"/>
</p>

<p align="center">
<b>AI-powered Business Intelligence Platform that transforms raw datasets into actionable insights using Machine Learning, Generative AI, and Interactive Dashboards.</b>
</p>

---

# 📖 Overview

**InsightAI** is an enterprise-grade AI-powered Business Intelligence and Data Analytics platform designed for students, analysts, startups, and businesses.

Simply upload your CSV, Excel, or JSON dataset, and InsightAI automatically:

- 📊 Audits data quality
- 🧹 Cleans messy datasets
- 📈 Generates interactive visualizations
- 🤖 Answers questions in natural language
- 🧠 Creates executive AI insights
- 🔍 Detects anomalies & fraud
- 📉 Forecasts future trends
- ⚡ Trains Machine Learning models
- 📄 Exports professional reports

No SQL or coding knowledge required.

---

# ✨ Features

## 🔐 Authentication

- Email & Password Login
- Google Sign-In
- User Profiles
- Secure Authentication
- Account Settings

---

## 📂 Dataset Upload

Supports

- CSV
- XLSX
- XLS
- JSON

Features

- Drag & Drop Upload
- Large File Support
- Dataset Preview
- Automatic Schema Detection

---

## 📊 Data Quality Audit

Automatically detects

- Missing Values
- Duplicate Rows
- Invalid Data Types
- Outliers
- Empty Columns
- Data Consistency Issues

Provides an overall

**Data Quality Score (0–100%)**

---

## 🧹 AI Data Cleaning

One-click intelligent cleaning

- Remove Duplicates
- Fill Missing Values
- Header Normalization
- Data Type Conversion
- IQR Outlier Clipping
- Column Formatting

---

## 📈 Visualization Studio

Create beautiful interactive charts

- Bar Chart
- Line Chart
- Pie Chart
- Histogram
- Scatter Plot
- Heatmap
- Correlation Matrix
- Box Plot

Built using

- Plotly
- Recharts

---

## 💬 Chat With Your Data

Ask questions in plain English

Example

> Which product generated the highest revenue?

> Show monthly sales trends.

> Which city has the maximum profit?

Powered by

- Google Gemini
- Pandas
- Python Execution Engine

---

## 🎤 Voice AI Assistant

- Speech Recognition
- Voice Commands
- AI Responses
- Natural Language Processing

---

## 🧠 AI Business Insights

Generate

- Executive Summary
- Key Findings
- Important Trends
- Bottlenecks
- Business Risks
- Growth Opportunities
- AI Recommendations

Supports multiple languages.

---

## 🤖 AutoML Studio

Automatically detects

- Classification
- Regression

Algorithms

- Random Forest
- XGBoost
- LightGBM
- Logistic Regression
- Linear Regression

Includes

- Accuracy
- Precision
- Recall
- F1 Score
- ROC Curve
- Feature Importance
- Prediction Sandbox

---

## 📉 Time-Series Forecasting

Predict

- Sales
- Revenue
- Profit
- Customer Growth

Forecast Options

- 7 Days
- 30 Days
- 90 Days
- 12 Months

Includes confidence intervals.

---

## 🚨 Anomaly Detection

Identify

- Fraud
- Suspicious Transactions
- Sales Outliers
- Inventory Issues

Powered by

- Isolation Forest

---

## 📄 Report Generator

Export

- PDF Reports
- PowerPoint Presentations
- Excel Reports

Reports include

- Charts
- KPIs
- Insights
- Forecasts

---

## 🧑‍💼 Admin Dashboard

Manage

- Users
- Uploaded Datasets
- Reports
- API Usage
- Audit Logs
- Analytics

---

## 🛠 AI Developer Tools

- AI SQL Generator
- AI Python Script Generator
- Dashboard Generator
- Data Explanation Assistant

---

# 🏗️ Technology Stack

## Frontend

- Next.js 14 (App Router)
- React
- TypeScript
- Tailwind CSS
- Framer Motion
- Lucide Icons
- Plotly.js
- Recharts

---

## Backend

- FastAPI
- Python
- Uvicorn

---

## Data Science

- Pandas
- NumPy
- Scikit-Learn
- XGBoost
- LightGBM
- Statsmodels

---

## AI

- Google Gemini API
- Prompt Engineering
- NLP

---

## Database

- Convex Cloud
- Local Cache

---

## Report Generation

- ReportLab
- python-pptx
- openpyxl

---

# 🏛 System Architecture

```
                  User
                    │
                    ▼
          Next.js Frontend
                    │
      ┌─────────────┴─────────────┐
      ▼                           ▼
 Convex Cloud               FastAPI Backend
(User/Auth/Data)                 │
                                 │
      ┌─────────────┬────────────┴─────────────┐
      ▼             ▼              ▼           ▼
  Pandas       Scikit-Learn      Gemini     Reports
                                AI API
```

---

# 📁 Project Structure

```
InsightAI/
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── public/
│   └── styles/
│
├── backend/
│   ├── api/
│   ├── ml/
│   ├── ai/
│   ├── utils/
│   ├── tests/
│   └── run.py
│
├── convex/
│
├── datasets/
│
├── reports/
│
├── docs/
│
├── README.md
│
└── requirements.txt
```

---

# 🚀 Getting Started

## Clone Repository

```bash
git clone https://github.com/yourusername/InsightAI.git

cd InsightAI
```

---

## Backend Setup

Install dependencies

```bash
pip install -r backend/requirements.txt
```

Run FastAPI

```bash
python backend/run.py
```

Backend

```
http://127.0.0.1:8000
```

Swagger Docs

```
http://127.0.0.1:8000/docs
```

---

## Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

Open

```
http://localhost:3000
```

---

# 🔑 Environment Variables

### Frontend

```env
NEXT_PUBLIC_CONVEX_URL=your_convex_url
```

### Backend

```env
GEMINI_API_KEY=your_api_key
```

---

# 🧪 Run Tests

```bash
python -m backend.tests.test_api
```

---

# 🎯 Roadmap

- Authentication
- Dataset Upload
- AI Data Cleaning
- Interactive Dashboard
- Chat With Data
- AutoML
- Forecasting
- Fraud Detection
- AI Reports
- Docker Deployment
- Cloud Deployment

---

# 📸 Screenshots

> Add screenshots here

- Login Page
- Dashboard
- Upload Dataset
- Visualizations
- Chat With Data
- Forecasting
- Reports

---

# 🌟 Future Enhancements

- Multi-user Collaboration
- Real-time Dashboard Sharing
- AI Agents
- Scheduled Reports
- Email Notifications
- Database Connectors
- Power BI Integration
- Snowflake Support
- AWS Deployment
- Kubernetes Support

---

# 🤝 Contributing

Contributions are welcome!

1. Fork the repository

2. Create your feature branch

```bash
git checkout -b feature/new-feature
```

3. Commit your changes

```bash
git commit -m "Added new feature"
```

4. Push to GitHub

```bash
git push origin feature/new-feature
```

5. Open a Pull Request

---

# 📜 License

This project is licensed under the **MIT License**.

---

# 👨‍💻 Author

**Rishi Singh**

Final Year B.Tech CSE (Data Science)

Passionate about Artificial Intelligence, Machine Learning, Data Science, and Full-Stack Development.

---

<p align="center">
⭐ If you found this project useful, don't forget to star the repository!
</p>
