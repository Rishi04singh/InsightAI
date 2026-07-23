"use client";

import React, { useState } from "react";
import { useApp } from "@/lib/context";
import { generateSQL, generatePythonScript } from "@/lib/api";
import { Wrench, Database, Terminal, LayoutGrid, Code, Sparkles, Copy, Check } from "lucide-react";

export default function ToolsPage() {
  const { activeDataset, apiKey } = useApp();
  const [activeTab, setActiveTab] = useState<"sql" | "python" | "dashboard">("sql");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  const handleRunTool = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResult(null);

    const schemaStr = activeDataset ? activeDataset.columns.join(", ") : "id, created_at, revenue, category, region";
    const cols = activeDataset ? activeDataset.columns : ["id", "revenue", "category"];

    try {
      if (activeTab === "sql") {
        const res = await generateSQL({ query, schema_info: schemaStr, api_key: apiKey });
        setResult(res);
      } else if (activeTab === "python") {
        const res = await generatePythonScript({ query, columns: cols, api_key: apiKey });
        setResult(res);
      }
    } catch (err: any) {
      alert("Error generating tool output: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Wrench className="w-6 h-6 text-indigo-400" />
          Bonus AI Developer Tools & Code Generators
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          AI SQL Generator, AI Python Pandas Script Generator, and AI Dashboard Layout Generator.
        </p>
      </div>

      {/* Tabs Switcher */}
      <div className="flex border-b border-slate-800 gap-4 text-xs font-semibold">
        <button
          onClick={() => { setActiveTab("sql"); setResult(null); }}
          className={`pb-3 flex items-center gap-2 border-b-2 transition ${
            activeTab === "sql" ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <Database className="w-4 h-4" /> AI SQL Generator
        </button>
        <button
          onClick={() => { setActiveTab("python"); setResult(null); }}
          className={`pb-3 flex items-center gap-2 border-b-2 transition ${
            activeTab === "python" ? "border-indigo-500 text-indigo-400" : "border-transparent text-slate-400 hover:text-white"
          }`}
        >
          <Terminal className="w-4 h-4" /> AI Python Script Generator
        </button>
      </div>

      {/* Input Box */}
      <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
        <label className="text-xs font-bold text-white block">
          Describe the data transformation or query in plain English:
        </label>
        <textarea
          rows={3}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            activeTab === "sql"
              ? "e.g. Find top 10 customers by total revenue in 2024 grouped by region..."
              : "e.g. Load dataset, fill missing values with column median, and group by category..."
          }
          className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-indigo-500"
        />

        <div className="flex justify-end">
          <button
            onClick={handleRunTool}
            disabled={loading || !query.trim()}
            className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            <span>Generate Code</span>
          </button>
        </div>
      </div>

      {/* Code Result Display */}
      {result && (
        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Code className="w-4 h-4 text-emerald-400" /> Generated Code Output
            </span>
            <button
              onClick={() => copyToClipboard(result.sql_query || result.python_code)}
              className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? "Copied!" : "Copy Code"}</span>
            </button>
          </div>

          <pre className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-xs font-mono text-emerald-400 overflow-x-auto">
            {result.sql_query || result.python_code}
          </pre>

          {result.explanation && (
            <p className="text-xs text-slate-400 leading-relaxed pt-2">
              <span className="font-semibold text-slate-300">Explanation:</span> {result.explanation}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
