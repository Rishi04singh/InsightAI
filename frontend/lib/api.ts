export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000/api";
export const CONVEX_URL = process.env.NEXT_PUBLIC_CONVEX_URL || "https://incredible-mouse-897.convex.cloud";

export async function convexRegisterUser(name: string, email: string, password: string) {
  const res = await fetch(`${CONVEX_URL}/api/mutation`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      path: "users:registerUser",
      args: { name, email, password }
    })
  });
  const data = await res.json();
  if (data.status === "error") {
    throw new Error(data.errorMessage || "Failed to register account in database");
  }
  return data.value;
}

export async function convexLoginUser(email: string, password: string) {
  const res = await fetch(`${CONVEX_URL}/api/mutation`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      path: "users:loginUser",
      args: { email, password }
    })
  });
  const data = await res.json();
  if (data.status === "error") {
    throw new Error(data.errorMessage || "Failed to sign in to database");
  }
  return data.value;
}

export async function saveConvexActivity(action: string, details: string, userId: string = "user_demo") {
  try {
    await fetch(`${CONVEX_URL}/api/mutation`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: "projects:logActivity",
        args: { userId, action, details }
      })
    });
  } catch (err) {
    console.error("Convex logging error:", err);
  }
}

export async function saveConvexProject(title: string, datasetName: string, rowCount: number, colCount: number, qualityScore: number, userId: string = "user_demo") {
  try {
    await fetch(`${CONVEX_URL}/api/mutation`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: "projects:createProject",
        args: { userId, title, datasetName, rowCount, colCount, qualityScore }
      })
    });
  } catch (err) {
    console.error("Convex project save error:", err);
  }
}

export async function uploadDataset(inputFiles: File | File[], userId: string = "user_demo") {
  const formData = new FormData();
  const fileArray = Array.isArray(inputFiles) ? inputFiles : [inputFiles];
  
  fileArray.forEach((f) => {
    formData.append("files", f);
  });

  const res = await fetch(`${API_BASE}/upload`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const errorData = await res.json();
    throw new Error(errorData.detail || "Failed to upload dataset");
  }

  const data = await res.json();

  // Automatically save project & activity log to Convex Cloud DB
  if (data && data.audit) {
    const filename = data.filename || fileArray[0]?.name || "dataset.csv";
    saveConvexProject(`Project - ${filename}`, filename, data.audit.total_rows, data.columns.length, data.audit.quality_score, userId);
    saveConvexActivity("Uploaded Dataset", `File '${filename}' (${data.audit.total_rows} rows) uploaded and audited.`, userId);
  }

  return data;
}

export async function cleanDataset(payload: {
  dataset_id: string;
  remove_duplicates?: boolean;
  fill_missing?: string;
  convert_types?: boolean;
  handle_outliers?: string;
  rename_columns?: boolean;
}) {
  const res = await fetch(`${API_BASE}/clean`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to clean dataset");
  return res.json();
}

export async function fetchVisualizations(payload: {
  dataset_id: string;
  chart_config?: any;
}) {
  const res = await fetch(`${API_BASE}/visualize`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to fetch visualizations");
  return res.json();
}

export async function chatWithData(payload: {
  dataset_id: string;
  query: string;
  api_key?: string;
}) {
  const res = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to process chat query");
  return res.json();
}

export async function fetchInsights(payload: {
  dataset_id: string;
  language?: string;
  api_key?: string;
}) {
  const res = await fetch(`${API_BASE}/insights`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to generate AI insights");
  return res.json();
}

export async function trainMLModel(payload: {
  dataset_id: string;
  target_col: string;
  algorithm?: string;
}) {
  const res = await fetch(`${API_BASE}/ml/train`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || "Failed to train ML model");
  }
  return res.json();
}

export async function predictML(payload: {
  model_id: string;
  input_features: Record<string, any>;
}) {
  const res = await fetch(`${API_BASE}/ml/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to generate prediction");
  return res.json();
}

export async function generateForecast(payload: {
  dataset_id: string;
  date_col: string;
  target_col: string;
  horizon?: number;
}) {
  const res = await fetch(`${API_BASE}/forecast`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to generate forecast");
  return res.json();
}

export async function detectAnomalies(payload: {
  dataset_id: string;
  contamination?: number;
}) {
  const res = await fetch(`${API_BASE}/anomalies`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Failed to detect anomalies");
  return res.json();
}

export async function generateSQL(payload: {
  query: string;
  schema_info: string;
  api_key?: string;
}) {
  const res = await fetch(`${API_BASE}/tools/sql`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function generatePythonScript(payload: {
  query: string;
  columns: string[];
  api_key?: string;
}) {
  const res = await fetch(`${API_BASE}/tools/python`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return res.json();
}

export async function downloadReport(payload: {
  dataset_id: string;
  format: "pdf" | "pptx" | "excel";
  title?: string;
  api_key?: string;
}) {
  const res = await fetch(`${API_BASE}/reports/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  
  if (!res.ok) throw new Error("Failed to generate report file");
  
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `insight_ai_report.${payload.format === "excel" ? "xlsx" : payload.format}`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export async function fetchAIDashboard(dataset_id: string) {
  if (!dataset_id) return null;
  try {
    const primaryUrl = `${API_BASE}/dashboard/analyze`;
    let res = await fetch(primaryUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dataset_id }),
    }).catch(() => null);

    if (!res || !res.ok) {
      const altHost = primaryUrl.includes("127.0.0.1") ? "localhost" : "127.0.0.1";
      const fallbackUrl = primaryUrl.includes("127.0.0.1")
        ? primaryUrl.replace("127.0.0.1", "localhost")
        : primaryUrl.replace("localhost", "127.0.0.1");
      res = await fetch(fallbackUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dataset_id }),
      }).catch(() => null);
    }

    if (!res || !res.ok) return null;
    return await res.json().catch(() => null);
  } catch (err) {
    return null;
  }
}

