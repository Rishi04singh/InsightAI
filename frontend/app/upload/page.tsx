"use client";

import React, { useState } from "react";
import { useApp } from "@/lib/context";
import { uploadDataset } from "@/lib/api";
import { Upload, FileSpreadsheet, CheckCircle2, AlertTriangle, Database, Sparkles, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useUser } from "@clerk/nextjs";

export default function UploadPage() {
  const { activeDataset, setActiveDataset } = useApp();
  const { user } = useUser();
  const [loading, setLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleFileUpload = async (files: FileList | File[]) => {
    setLoading(true);
    try {
      const userId = user?.primaryEmailAddress?.emailAddress || user?.id || "user_demo";
      const fileArray = Array.from(files);
      const result = await uploadDataset(fileArray, userId);
      setActiveDataset(result);
    } catch (err: any) {
      alert("Error uploading dataset: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileUpload(e.dataTransfer.files);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Upload className="w-6 h-6 text-indigo-400" />
          Dataset Upload & Data Audit Studio
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Upload single or multiple CSV, Excel (.xlsx, .xls), or JSON data files (3-4 files at once!) to automatically merge, clean, and analyze.
        </p>
      </div>

      {/* Drag and Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={onDrop}
        className={`glass-card border-2 border-dashed p-10 rounded-3xl text-center transition-all ${
          dragActive
            ? "border-indigo-500 bg-indigo-950/20"
            : "border-slate-800 hover:border-slate-700 bg-slate-950/40"
        }`}
      >
        <div className="max-w-md mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-indigo-950/60 border border-indigo-800/50 flex items-center justify-center mx-auto text-indigo-400 shadow-xl shadow-indigo-600/10">
            <FileSpreadsheet className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Drag and Drop single or multiple CSV/Excel Files</h3>
            <p className="text-xs text-slate-400 mt-1">Select 1 or 3-4 files at once to merge datasets (CSV, XLSX, XLS, JSON)</p>
          </div>

          <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/30 cursor-pointer transition">
            <Upload className="w-4 h-4" />
            <span>Select File(s) from Computer (Multi-Upload)</span>
            <input
              type="file"
              multiple
              accept=".csv,.xlsx,.xls,.json"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  handleFileUpload(e.target.files);
                }
              }}
            />
          </label>
        </div>
      </div>

      {/* Active Dataset Audit Summary */}
      {activeDataset && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              Automated Health Check Audit Results
            </h2>
            <Link
              href="/clean"
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md"
            >
              <Sparkles className="w-4 h-4" />
              Proceed to 1-Click AI Clean
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Multi-File Source Breakdown Card */}
          {activeDataset.file_sources && activeDataset.file_sources.length > 0 && (
            <div className="glass-card p-5 rounded-3xl border border-indigo-500/20 bg-indigo-950/20 space-y-3">
              <div className="flex items-center justify-between border-b border-indigo-500/20 pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Database className="w-4 h-4 text-indigo-400" />
                  Uploaded Multi-File Bundle Sources ({activeDataset.file_sources.length} Files Uploaded)
                </h3>
                <span className="bg-indigo-500/20 text-indigo-300 text-xs px-2.5 py-0.5 rounded-full border border-indigo-500/30 font-semibold">
                  Auto-Merged Bundle
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
                {activeDataset.file_sources.map((src: any, idx: number) => {
                  const isActive = activeDataset.dataset_id === src.dataset_id;
                  return (
                    <button
                      key={idx}
                      onClick={() => {
                        setActiveDataset({
                          dataset_id: src.dataset_id,
                          filename: src.filename,
                          audit: src.audit,
                          columns: src.columns,
                          head: src.head,
                          file_sources: activeDataset.file_sources
                        });
                      }}
                      className={`text-left p-3.5 rounded-2xl transition-all cursor-pointer border ${
                        isActive
                          ? "bg-indigo-950/60 border-indigo-500 shadow-lg shadow-indigo-500/20 ring-1 ring-indigo-500"
                          : "bg-slate-900/80 border-slate-800 hover:border-indigo-500/50 hover:bg-slate-900"
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-semibold text-white truncate">
                        <span className="truncate flex items-center gap-1.5">
                          {isActive && <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />}
                          {src.filename}
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-semibold ${
                          isActive ? "bg-indigo-500 text-white" : "bg-indigo-500/20 text-indigo-300"
                        }`}>
                          {isActive ? "ACTIVE FILE" : `Select File #${idx + 1}`}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center justify-between pt-2">
                        <span>Rows: <strong className="text-emerald-400">{src.rows.toLocaleString()}</strong></span>
                        <span>Columns: <strong className="text-indigo-300">{src.cols}</strong></span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 font-medium">Dataset Quality Score</span>
              <div className="text-2xl font-bold text-emerald-400">
                {activeDataset.audit.quality_score}%
              </div>
            </div>

            <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 font-medium">Total Rows & Columns</span>
              <div className="text-2xl font-bold text-white">
                {activeDataset.audit.total_rows.toLocaleString()} × {activeDataset.audit.total_cols}
              </div>
            </div>

            <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 font-medium">Missing Cells Total</span>
              <div className="text-2xl font-bold text-amber-400">
                {activeDataset.audit.missing_total}
              </div>
            </div>

            <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400 font-medium">Duplicate Rows Count</span>
              <div className="text-2xl font-bold text-pink-400">
                {activeDataset.audit.duplicates_total}
              </div>
            </div>
          </div>

          {/* Column Breakdown Audit Table */}
          <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
            <div className="p-4 border-b border-slate-800 font-semibold text-xs text-white">
              Column Audit Breakdown
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-900/60 text-slate-400 font-medium">
                  <tr>
                    <th className="p-3">Column Name</th>
                    <th className="p-3">Data Type</th>
                    <th className="p-3">Missing Values</th>
                    <th className="p-3">Unique Values</th>
                    <th className="p-3">Outliers (IQR)</th>
                    <th className="p-3">Sample Values</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300">
                  {activeDataset.audit.columns.map((col: any) => (
                    <tr key={col.name} className="hover:bg-slate-900/40">
                      <td className="p-3 font-semibold text-white">{col.name}</td>
                      <td className="p-3 font-mono text-indigo-400">{col.dtype}</td>
                      <td className="p-3">
                        {col.missing_count > 0 ? (
                          <span className="text-amber-400 font-semibold">{col.missing_count} ({col.missing_pct}%)</span>
                        ) : (
                          <span className="text-emerald-400">0 (0%)</span>
                        )}
                      </td>
                      <td className="p-3">{col.unique_count}</td>
                      <td className="p-3">
                        {col.outliers_count > 0 ? (
                          <span className="text-pink-400 font-semibold">{col.outliers_count}</span>
                        ) : (
                          "0"
                        )}
                      </td>
                      <td className="p-3 font-mono text-slate-400 truncate max-w-xs">
                        {col.sample_values.join(", ")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Raw Data Preview Grid */}
          <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
            <div className="p-4 border-b border-slate-800 font-semibold text-xs text-white flex items-center justify-between">
              <span>First 10 Data Rows Preview</span>
              <span className="text-slate-500 text-[11px]">Showing raw uploaded values</span>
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
      )}
    </div>
  );
}
