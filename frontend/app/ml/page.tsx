"use client";

import React, { useState } from "react";
import { useApp } from "@/lib/context";
import { trainMLModel, predictML } from "@/lib/api";
import { Cpu, Play, CheckCircle2, BarChart2, Activity, Zap, HelpCircle } from "lucide-react";

export default function MLPage() {
  const { activeDataset } = useApp();
  const [targetCol, setTargetCol] = useState("");
  const [algorithm, setAlgorithm] = useState("auto");
  const [loading, setLoading] = useState(false);
  const [mlResult, setMlResult] = useState<any>(null);

  const [sandboxInputs, setSandboxInputs] = useState<Record<string, any>>({});
  const [predictionResult, setPredictionResult] = useState<any>(null);
  const [predicting, setPredicting] = useState(false);

  if (!activeDataset) {
    return (
      <div className="glass-card p-12 rounded-3xl text-center max-w-md mx-auto space-y-4 my-12">
        <Cpu className="w-12 h-12 text-blue-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">No Dataset Active</h2>
        <p className="text-xs text-slate-400">Please upload a dataset first to train machine learning models.</p>
      </div>
    );
  }

  const handleTrain = async () => {
    if (!targetCol) {
      alert("Please select a target column to predict.");
      return;
    }
    setLoading(true);
    setMlResult(null);
    setPredictionResult(null);

    try {
      const res = await trainMLModel({
        dataset_id: activeDataset.dataset_id,
        target_col: targetCol,
        algorithm: algorithm,
      });
      setMlResult(res);

      // Initialize sandbox inputs with defaults
      const initInputs: Record<string, any> = {};
      res.feature_cols.forEach((col: string) => {
        initInputs[col] = 0;
      });
      setSandboxInputs(initInputs);
    } catch (err: any) {
      alert("Error training model: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePredict = async () => {
    if (!mlResult) return;
    setPredicting(true);
    try {
      const res = await predictML({
        model_id: mlResult.model_id,
        input_features: sandboxInputs,
      });
      setPredictionResult(res.prediction);
    } catch (err: any) {
      alert("Error generating prediction: " + err.message);
    } finally {
      setPredicting(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Cpu className="w-6 h-6 text-blue-400" />
          AutoML Machine Learning Studio
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Automated problem detection (Classification vs Regression). Trains Random Forest, XGBoost, & LightGBM with live confusion matrices and predictions.
        </p>
      </div>

      {/* Model Training Configuration */}
      <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
        <h2 className="text-sm font-bold text-white border-b border-slate-800 pb-3">
          AutoML Training Setup
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="text-xs text-slate-300 block mb-1">Target Column to Predict</label>
            <select
              value={targetCol}
              onChange={(e) => setTargetCol(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
            >
              <option value="">Select Target Column</option>
              {activeDataset.columns.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-300 block mb-1">Algorithm Selection</label>
            <select
              value={algorithm}
              onChange={(e) => setAlgorithm(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
            >
              <option value="auto">Auto Select Best Algorithm</option>
              <option value="Random Forest">Random Forest</option>
              <option value="XGBoost">XGBoost</option>
              <option value="LightGBM">LightGBM</option>
              <option value="Logistic Regression">Logistic / Linear Regression</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={handleTrain}
              disabled={loading || !targetCol}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 flex items-center justify-center gap-2 transition"
            >
              {loading ? <Zap className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4 fill-white" />}
              <span>Train AutoML Model</span>
            </button>
          </div>
        </div>
      </div>

      {/* Model Training Diagnostics Results */}
      {mlResult && (
        <div className="space-y-6">
          {/* Header Scorecard */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400">Problem Type</span>
              <div className="text-lg font-bold text-indigo-400 capitalize">{mlResult.problem_type}</div>
            </div>
            <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
              <span className="text-xs text-slate-400">Selected Algorithm</span>
              <div className="text-lg font-bold text-white">{mlResult.algorithm}</div>
            </div>
            {mlResult.problem_type === "classification" ? (
              <>
                <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400">Model Accuracy</span>
                  <div className="text-lg font-bold text-emerald-400">{(mlResult.metrics.accuracy * 100).toFixed(1)}%</div>
                </div>
                <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400">F1-Score</span>
                  <div className="text-lg font-bold text-purple-400">{(mlResult.metrics.f1_score * 100).toFixed(1)}%</div>
                </div>
              </>
            ) : (
              <>
                <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400">R² Score</span>
                  <div className="text-lg font-bold text-emerald-400">{mlResult.metrics.r2_score}</div>
                </div>
                <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400">RMSE</span>
                  <div className="text-lg font-bold text-amber-400">{mlResult.metrics.rmse}</div>
                </div>
              </>
            )}
          </div>

          {/* Feature Importance & Confusion Matrix */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Feature Importance */}
            <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <BarChart2 className="w-4 h-4 text-indigo-400" /> Feature Importance Ranking
              </h3>
              <div className="space-y-3">
                {mlResult.feature_importance?.map((fi: any) => (
                  <div key={fi.feature} className="space-y-1">
                    <div className="flex justify-between text-xs font-medium text-slate-300">
                      <span>{fi.feature}</span>
                      <span className="font-mono text-indigo-400">{(fi.importance * 100).toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-indigo-500 h-full rounded-full"
                        style={{ width: `${Math.max(5, fi.importance * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Confusion Matrix or Metrics Summary */}
            {mlResult.confusion_matrix && (
              <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-purple-400" /> Confusion Matrix Heatmap
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-center text-xs">
                    <thead>
                      <tr className="text-slate-400">
                        <th className="p-2">Actual \ Pred</th>
                        {mlResult.confusion_matrix.labels.map((lbl: string) => (
                          <th key={lbl} className="p-2 font-bold text-white">{lbl}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {mlResult.confusion_matrix.matrix.map((row: number[], rIdx: number) => (
                        <tr key={rIdx}>
                          <td className="p-2 font-bold text-slate-300">{mlResult.confusion_matrix.labels[rIdx]}</td>
                          {row.map((cell: number, cIdx: number) => (
                            <td key={cIdx} className="p-3">
                              <span
                                className={`px-3 py-1.5 rounded-lg font-mono font-bold ${
                                  rIdx === cIdx ? "bg-emerald-950/80 text-emerald-400 border border-emerald-800" : "bg-slate-900 text-slate-400"
                                }`}
                              >
                                {cell}
                              </span>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Interactive Runtime Sandbox Prediction Form */}
          <div className="glass-card p-6 rounded-3xl border border-blue-900/40 bg-blue-950/10 space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-blue-400" /> Live Interactive Prediction Sandbox
            </h3>
            <p className="text-xs text-slate-400">
              Input hypothetical feature values below to get real-time ML predictions from your trained model.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {mlResult.feature_cols.map((col: string) => (
                <div key={col}>
                  <label className="text-[11px] text-slate-300 block mb-1">{col}</label>
                  <input
                    type="text"
                    value={sandboxInputs[col] ?? ""}
                    onChange={(e) => setSandboxInputs({ ...sandboxInputs, [col]: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <button
                onClick={handlePredict}
                disabled={predicting}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-md"
              >
                {predicting ? "Computing..." : "Run Prediction"}
              </button>

              {predictionResult !== null && (
                <div className="flex items-center gap-2 bg-slate-900 border border-indigo-500/50 px-4 py-2 rounded-xl">
                  <span className="text-xs text-slate-400 font-medium">Predicted Output:</span>
                  <span className="text-sm font-extrabold text-emerald-400 font-mono">
                    {String(predictionResult)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
