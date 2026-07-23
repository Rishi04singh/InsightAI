"use client";

import React, { useState } from "react";
import { useApp } from "@/lib/context";
import { cleanDataset } from "@/lib/api";
import { Sparkles, CheckCircle2, RefreshCw, FileText, ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";

export default function CleanPage() {
  const { activeDataset, setActiveDataset } = useApp();
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);
  
  const [removeDuplicates, setRemoveDuplicates] = useState(true);
  const [fillMissing, setFillMissing] = useState("auto");
  const [convertTypes, setConvertTypes] = useState(true);
  const [handleOutliers, setHandleOutliers] = useState("iqr_clip");
  const [renameColumns, setRenameColumns] = useState(true);

  if (!activeDataset) {
    return (
      <div className="glass-card p-12 rounded-3xl text-center max-w-md mx-auto space-y-4 my-12">
        <Sparkles className="w-12 h-12 text-indigo-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">No Dataset Active</h2>
        <p className="text-xs text-slate-400">Please upload or load a dataset first to perform AI Data Cleaning.</p>
        <Link href="/upload" className="inline-block px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg">
          Go to Dataset Upload
        </Link>
      </div>
    );
  }

  const handleClean = async () => {
    setLoading(true);
    try {
      const res = await cleanDataset({
        dataset_id: activeDataset.dataset_id,
        remove_duplicates: removeDuplicates,
        fill_missing: fillMissing,
        convert_types: convertTypes,
        handle_outliers: handleOutliers,
        rename_columns: renameColumns,
      });

      setLogs(res.logs);
      setActiveDataset({
        ...activeDataset,
        audit: res.audit,
        columns: res.columns,
        head: res.head,
      });
    } catch (err: any) {
      alert("Error cleaning dataset: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Sparkles className="w-6 h-6 text-purple-400" />
          AI 1-Click Data Cleaning Studio
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Automatically detect and fix data issues including missing values, duplicates, bad column headers, incorrect types, and extreme statistical outliers.
        </p>
      </div>

      {/* Cleaning Configurations Panel */}
      <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-6">
        <h2 className="text-base font-bold text-white border-b border-slate-800 pb-3">
          Cleaning Strategy & Rule Configurations
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={removeDuplicates}
                onChange={(e) => setRemoveDuplicates(e.target.checked)}
                className="mt-1 w-4 h-4 accent-indigo-600 rounded"
              />
              <div>
                <span className="text-xs font-semibold text-white">✔ Remove Duplicate Rows</span>
                <p className="text-[11px] text-slate-400">Identifies and purges exact duplicate data records.</p>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={renameColumns}
                onChange={(e) => setRenameColumns(e.target.checked)}
                className="mt-1 w-4 h-4 accent-indigo-600 rounded"
              />
              <div>
                <span className="text-xs font-semibold text-white">✔ Normalize Column Names</span>
                <p className="text-[11px] text-slate-400">Converts header titles to clean lowercase snake_case format.</p>
              </div>
            </label>

            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={convertTypes}
                onChange={(e) => setConvertTypes(e.target.checked)}
                className="mt-1 w-4 h-4 accent-indigo-600 rounded"
              />
              <div>
                <span className="text-xs font-semibold text-white">✔ Auto-Convert Data Types</span>
                <p className="text-[11px] text-slate-400">Parses strings into ISO Datetime and numeric floats/ints.</p>
              </div>
            </label>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-white block mb-1">
                Missing Values Imputation Strategy
              </label>
              <select
                value={fillMissing}
                onChange={(e) => setFillMissing(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              >
                <option value="auto">Auto Smart Impute (Median for numeric, Mode for strings)</option>
                <option value="mean">Mean Imputation (Numeric columns)</option>
                <option value="median">Median Imputation (Numeric columns)</option>
                <option value="drop">Drop Rows with Missing Values</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-white block mb-1">
                Outliers Handling (IQR Method)
              </label>
              <select
                value={handleOutliers}
                onChange={(e) => setHandleOutliers(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              >
                <option value="iqr_clip">IQR Clipping (Cap values to 1.5x IQR upper/lower bounds)</option>
                <option value="none">Ignore Outliers</option>
              </select>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={handleClean}
            disabled={loading}
            className="px-6 py-3 rounded-xl gradient-bg text-white text-xs font-bold shadow-lg shadow-indigo-500/30 flex items-center gap-2 transition hover:opacity-90"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>Execute 1-Click AI Clean</span>
          </button>
        </div>
      </div>

      {/* Cleaning Logs & Audit Diff */}
      {logs.length > 0 && (
        <div className="glass-card p-6 rounded-3xl border border-emerald-800/40 bg-emerald-950/10 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              AI Execution Activity Log
            </h2>
            <Link
              href="/visualize"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <span>Explore Visualizations</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="space-y-2">
            {logs.map((log, idx) => (
              <div key={idx} className="flex items-center gap-2 text-xs text-slate-300 font-mono bg-slate-900/60 p-2.5 rounded-xl border border-slate-800">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{log}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Post Clean Data Table */}
      <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
        <div className="p-4 border-b border-slate-800 font-semibold text-xs text-white">
          Cleaned Dataset Preview (Current Quality Score: {activeDataset.audit.quality_score}%)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400">
              <tr>
                {activeDataset.columns.map((c) => (
                  <th key={c} className="p-3 whitespace-nowrap">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {activeDataset.head.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-900/40">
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
  );
}
