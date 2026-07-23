"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/lib/context";
import { fetchInsights } from "@/lib/api";
import { Lightbulb, CheckCircle2, TrendingUp, AlertTriangle, Target, Compass, RefreshCw, FileText } from "lucide-react";
import Link from "next/link";

export default function InsightsPage() {
  const { activeDataset, apiKey, language } = useApp();
  const [insights, setInsights] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeDataset) {
      loadInsights();
    }
  }, [activeDataset, language]);

  const loadInsights = async () => {
    setLoading(true);
    try {
      const res = await fetchInsights({
        dataset_id: activeDataset!.dataset_id,
        language: language,
        api_key: apiKey,
      });
      setInsights(res);
    } catch (err: any) {
      alert("Error loading insights: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!activeDataset) {
    return (
      <div className="glass-card p-12 rounded-3xl text-center max-w-md mx-auto space-y-4 my-12">
        <Lightbulb className="w-12 h-12 text-amber-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">No Dataset Active</h2>
        <p className="text-xs text-slate-400">Please upload a dataset to generate automated AI Business Insights.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <Lightbulb className="w-6 h-6 text-amber-400" />
            AI Business Insights & Storytelling ({language})
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Automated executive intelligence report summarizing key findings, risks, opportunities, and strategic next steps.
          </p>
        </div>

        <button
          onClick={loadInsights}
          disabled={loading}
          className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-200 text-xs font-medium flex items-center gap-2 transition shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-indigo-400" : ""}`} />
          <span>Regenerate Insights</span>
        </button>
      </div>

      {loading ? (
        <div className="glass-card p-12 rounded-3xl text-center space-y-3">
          <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin mx-auto" />
          <p className="text-xs text-slate-400">Gemini LLM is synthesizing dataset insights & executive story...</p>
        </div>
      ) : insights ? (
        <div className="space-y-6">
          {/* Executive Summary */}
          <div className="glass-card p-6 rounded-3xl border border-indigo-900/50 bg-indigo-950/20 space-y-2">
            <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-wider">
              <Compass className="w-4 h-4" /> 1. Executive Business Summary
            </div>
            <p className="text-sm text-slate-200 leading-relaxed font-medium">
              {insights.business_summary}
            </p>
          </div>

          {/* Key Findings Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4" /> 2. Key Findings
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {insights.key_findings?.map((f: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-400">•</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-blue-400 font-bold text-xs uppercase tracking-wider">
                <TrendingUp className="w-4 h-4" /> 3. Important Trends
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {insights.important_trends?.map((t: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-blue-400">•</span>
                    <span>{t}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" /> 4. Problems & Bottlenecks
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {insights.problems_detected?.map((p: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-amber-400">•</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-3">
              <div className="flex items-center gap-2 text-purple-400 font-bold text-xs uppercase tracking-wider">
                <Target className="w-4 h-4" /> 5. Growth Opportunities
              </div>
              <ul className="space-y-2 text-xs text-slate-300">
                {insights.opportunities?.map((o: string, i: number) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-purple-400">•</span>
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Strategic Recommendations Banner */}
          <div className="glass-card p-6 rounded-3xl border border-indigo-500/40 bg-gradient-to-r from-indigo-950/40 to-slate-950 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-indigo-400" />
                6. Actionable Strategic Recommendations
              </h2>
              <Link href="/reports" className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1">
                <FileText className="w-3.5 h-3.5" /> Export PDF Report
              </Link>
            </div>
            <div className="space-y-2">
              {insights.recommendations?.map((r: string, i: number) => (
                <div key={i} className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-xs text-slate-200 flex items-start gap-2">
                  <span className="font-bold text-indigo-400">Step {i + 1}:</span>
                  <span>{r}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
