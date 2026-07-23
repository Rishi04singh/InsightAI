"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/lib/context";
import { generateForecast } from "@/lib/api";
import { TrendingUp, Calendar, Zap, AlertCircle } from "lucide-react";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

export default function ForecastPage() {
  const { activeDataset } = useApp();
  const [dateCol, setDateCol] = useState("");
  const [targetCol, setTargetCol] = useState("");
  const [horizon, setHorizon] = useState(30);
  const [loading, setLoading] = useState(false);
  const [forecastResult, setForecastResult] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState("");

  // Intelligent column pre-selection
  useEffect(() => {
    if (activeDataset && activeDataset.columns.length > 0) {
      const cols = activeDataset.columns;
      
      // Intelligent date column detection
      const dCol = cols.find(c => /date|time|day|month|year|timestamp|created/i.test(c)) || cols[0];
      
      // Intelligent numeric column detection
      const tCol = cols.find(c => /sale|revenue|profit|price|amount|val|count|qty|total/i.test(c) && c !== dCol) || cols.find(c => c !== dCol) || cols[1] || cols[0];

      setDateCol(dCol);
      setTargetCol(tCol);
    }
  }, [activeDataset]);

  if (!activeDataset) {
    return (
      <div className="glass-card p-12 rounded-3xl text-center max-w-md mx-auto space-y-4 my-12">
        <TrendingUp className="w-12 h-12 text-cyan-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">No Dataset Active</h2>
        <p className="text-xs text-slate-400">Please upload a dataset first to generate time-series predictions.</p>
      </div>
    );
  }

  const handleForecast = async () => {
    if (!dateCol || !targetCol) {
      alert("Please select both Date column and Target Numeric column.");
      return;
    }
    setLoading(true);
    setErrorMessage("");
    setForecastResult(null);

    try {
      const res = await generateForecast({
        dataset_id: activeDataset.dataset_id,
        date_col: dateCol,
        target_col: targetCol,
        horizon: horizon,
      });

      if (res.error) {
        setErrorMessage(res.error);
      } else {
        setForecastResult(res);
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to generate forecast");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <TrendingUp className="w-6 h-6 text-cyan-400" />
          Time-Series Forecasting Studio
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Predict future Sales, Revenue, Profit, or Customer Traffic for the next 7 days, 30 days, or 12 months with confidence bounds.
        </p>
      </div>

      {/* Error Notification */}
      {errorMessage && (
        <div className="bg-rose-950/60 border border-rose-800/80 text-rose-200 text-xs p-4 rounded-2xl flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
          <div>
            <span className="font-bold block">Forecasting Notice</span>
            <span>{errorMessage}</span>
          </div>
        </div>
      )}

      {/* Forecast Controls Panel */}
      <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
        <h2 className="text-sm font-bold text-white border-b border-slate-800 pb-3">
          Forecasting Model Configurations
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="text-xs text-slate-300 block mb-1">Time/Date Column</label>
            <select
              value={dateCol}
              onChange={(e) => setDateCol(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
            >
              <option value="">Select Date Column</option>
              {activeDataset.columns.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-300 block mb-1">Target Numeric Metric</label>
            <select
              value={targetCol}
              onChange={(e) => setTargetCol(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
            >
              <option value="">Select Metric Column</option>
              {activeDataset.columns.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-300 block mb-1">Forecast Horizon</label>
            <select
              value={horizon}
              onChange={(e) => setHorizon(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
            >
              <option value={7}>Next 7 Days</option>
              <option value={30}>Next 30 Days (1 Month)</option>
              <option value={90}>Next 90 Days (Quarter)</option>
              <option value={365}>Next 365 Days (1 Year)</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleForecast}
              disabled={loading || !dateCol || !targetCol}
              className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold shadow-lg shadow-cyan-600/30 flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {loading ? <Zap className="w-4 h-4 animate-spin" /> : <TrendingUp className="w-4 h-4" />}
              <span>Generate Forecast</span>
            </button>
          </div>
        </div>
      </div>

      {/* Forecast Result Canvas */}
      {forecastResult && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400">Forecast Horizon</span>
              <div className="text-xl font-bold text-cyan-400">{forecastResult.horizon_days} Days</div>
            </div>
            <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400">Predicted Cumulative Sum</span>
              <div className="text-xl font-bold text-emerald-400">
                ${forecastResult.total_predicted_sum.toLocaleString()}
              </div>
            </div>
            <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400">Confidence Band</span>
              <div className="text-xl font-bold text-white">95% Interval</div>
            </div>
          </div>

          {/* Forecast Area Chart */}
          <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-cyan-400" />
              Predicted Trend Line with Confidence Bounds
            </h3>

            <div className="h-96 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={forecastResult.forecast}>
                  <defs>
                    <linearGradient id="forecastColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px" }} />
                  <Area type="monotone" dataKey="upper_bound" stroke="#334155" fillOpacity={0.1} fill="#334155" />
                  <Area type="monotone" dataKey="forecast" stroke="#06b6d4" strokeWidth={3} fillOpacity={1} fill="url(#forecastColor)" />
                  <Area type="monotone" dataKey="lower_bound" stroke="#334155" fillOpacity={0} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
