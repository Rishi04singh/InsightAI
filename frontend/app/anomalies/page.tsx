"use client";

import React, { useState } from "react";
import { useApp } from "@/lib/context";
import { detectAnomalies } from "@/lib/api";
import { ShieldAlert, AlertTriangle, ShieldCheck, Zap } from "lucide-react";

export default function AnomaliesPage() {
  const { activeDataset } = useApp();
  const [contamination, setContamination] = useState(0.05);
  const [loading, setLoading] = useState(false);
  const [anomalyResult, setAnomalyResult] = useState<any>(null);

  if (!activeDataset) {
    return (
      <div className="glass-card p-12 rounded-3xl text-center max-w-md mx-auto space-y-4 my-12">
        <ShieldAlert className="w-12 h-12 text-amber-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">No Dataset Active</h2>
        <p className="text-xs text-slate-400">Please upload a dataset to run Isolation Forest Anomaly Detection.</p>
      </div>
    );
  }

  const handleRun = async () => {
    setLoading(true);
    try {
      const res = await detectAnomalies({
        dataset_id: activeDataset.dataset_id,
        contamination: contamination,
      });
      setAnomalyResult(res);
    } catch (err: any) {
      alert("Error detecting anomalies: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-amber-400" />
          Anomaly & Fraud Detection Engine
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Identifies suspicious transactions, unusual sales drops, or abnormal records using Scikit-Learn Isolation Forest.
        </p>
      </div>

      {/* Control Configuration Panel */}
      <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
        <h2 className="text-sm font-bold text-white border-b border-slate-800 pb-3">
          Isolation Forest Detection Parameters
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-slate-300 block mb-1">Contamination Rate (Sensitivity)</label>
            <select
              value={contamination}
              onChange={(e) => setContamination(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
            >
              <option value={0.01}>1% (Strict - High Severity Only)</option>
              <option value={0.05}>5% (Standard - Recommended)</option>
              <option value={0.10}>10% (Sensitive - Flags Minor Outliers)</option>
            </select>
          </div>

          <div className="sm:col-span-2 flex items-end">
            <button
              onClick={handleRun}
              disabled={loading}
              className="w-full py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold shadow-lg shadow-amber-600/30 flex items-center justify-center gap-2 transition"
            >
              {loading ? <Zap className="w-4 h-4 animate-spin" /> : <ShieldAlert className="w-4 h-4" />}
              <span>Scan Dataset for Anomalies</span>
            </button>
          </div>
        </div>
      </div>

      {/* Results Overview */}
      {anomalyResult && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400">Total Analyzed Records</span>
              <div className="text-2xl font-bold text-white">{anomalyResult.total_records}</div>
            </div>
            <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400">Flagged Anomalies</span>
              <div className="text-2xl font-bold text-amber-400">{anomalyResult.anomaly_count}</div>
            </div>
            <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400">Anomaly Share</span>
              <div className="text-2xl font-bold text-pink-400">{anomalyResult.anomaly_rate_pct}%</div>
            </div>
          </div>

          {/* Anomalous Records Table */}
          <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
            <div className="p-4 border-b border-slate-800 font-semibold text-xs text-white flex items-center justify-between">
              <span>Top Flagged Anomalous Data Rows</span>
              <span className="text-xs text-amber-400 font-medium">Sorted by Isolation Risk Score</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/80 text-slate-400">
                  <tr>
                    <th className="p-3 text-amber-400">Risk Score</th>
                    {activeDataset.columns.map((c) => (
                      <th key={c} className="p-3 whitespace-nowrap">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {anomalyResult.anomalous_records.map((row: any, idx: number) => (
                    <tr key={idx} className="hover:bg-slate-900/40 bg-amber-950/10">
                      <td className="p-3 font-mono font-bold text-amber-400">
                        {row.anomaly_score}
                      </td>
                      {activeDataset.columns.map((c) => (
                        <td key={c} className="p-3 whitespace-nowrap">{String(row[c] ?? "")}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
