"use client";

import React, { useState, useEffect } from "react";
import { useApp } from "@/lib/context";
import { fetchVisualizations } from "@/lib/api";
import { BarChart3, PieChart as PieIcon, LineChart, ScatterChart as ScatterIcon, Sparkles, Filter, Info } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Line,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  AreaChart,
  Area,
  PieChart,
  Legend
} from "recharts";

const COLORS = ["#6366f1", "#a855f7", "#ec4899", "#10b981", "#f59e0b", "#3b82f6", "#06b6d4", "#8b5cf6"];

export default function VisualizePage() {
  const { activeDataset } = useApp();
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const [chartType, setChartType] = useState("bar");
  const [xAxis, setXAxis] = useState("");
  const [yAxis, setYAxis] = useState("");
  const [agg, setAgg] = useState("sum");

  useEffect(() => {
    if (activeDataset) {
      loadRecommendations();
    }
  }, [activeDataset]);

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      const res = await fetchVisualizations({ dataset_id: activeDataset!.dataset_id });
      setRecommendations(res.recommendations);
      if (res.active_chart) {
        setChartData(res.active_chart);
        setChartType(res.active_chart.chart_type || "bar");
        setXAxis(res.active_chart.x_key || "");
        setYAxis(res.active_chart.y_key || "");
      }
    } catch (err: any) {
      alert("Error loading visualizations: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyCustomChart = async () => {
    if (!activeDataset) return;
    setLoading(true);
    try {
      const res = await fetchVisualizations({
        dataset_id: activeDataset.dataset_id,
        chart_config: {
          chart_type: chartType,
          x_axis: xAxis,
          y_axis: yAxis,
          aggregation: agg
        }
      });
      setChartData(res.active_chart);
    } catch (err: any) {
      alert("Error rendering custom chart: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!activeDataset) {
    return (
      <div className="glass-card p-12 rounded-3xl text-center max-w-md mx-auto space-y-4 my-12">
        <BarChart3 className="w-12 h-12 text-indigo-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">No Dataset Active</h2>
        <p className="text-xs text-slate-400">Please upload a dataset first to generate interactive visualizations.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-emerald-400" />
          AI Interactive Data Visualizations
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Explore smart chart recommendations or build custom Bar, Line, Pie/Donut, Scatter, Box plot, Histogram, and Correlation Heatmaps.
        </p>
      </div>

      {/* Recommended Charts Bar */}
      {recommendations.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" /> AI Suggested Visualizations
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {recommendations.slice(0, 3).map((rec) => (
              <button
                key={rec.id}
                onClick={() => {
                  setChartType(rec.chart_type);
                  if (rec.x_axis) setXAxis(rec.x_axis);
                  if (rec.y_axis) setYAxis(rec.y_axis);
                  handleApplyCustomChart();
                }}
                className="glass-card p-4 rounded-2xl border border-slate-800 text-left hover:border-indigo-500/60 transition group space-y-1"
              >
                <div className="flex items-center justify-between text-xs font-bold text-white group-hover:text-indigo-400">
                  <span>{rec.title}</span>
                  <span className="uppercase text-[10px] bg-slate-900 px-2 py-0.5 rounded text-indigo-300">
                    {rec.chart_type}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 line-clamp-2">{rec.reason}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Custom Chart Controls Panel */}
      <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
        <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" /> Dynamic Controls & Axis Configuration
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="text-xs text-slate-300 block mb-1">Chart Type</label>
            <select
              value={chartType}
              onChange={(e) => setChartType(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
            >
              <option value="bar">Bar Chart</option>
              <option value="line">Line Chart</option>
              <option value="pie">Pie / Donut Chart</option>
              <option value="scatter">Scatter Plot</option>
              <option value="heatmap">Correlation Heatmap</option>
              <option value="histogram">Histogram</option>
              <option value="box">Box Plot</option>
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-300 block mb-1">X-Axis Column</label>
            <select
              value={xAxis}
              onChange={(e) => setXAxis(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
            >
              <option value="">Auto Select Column</option>
              {activeDataset.columns.map((col) => (
                <option key={col} value={col}>{col}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-300 block mb-1">Y-Axis Column (Value)</label>
            <select
              value={yAxis}
              onChange={(e) => setYAxis(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
            >
              <option value="">Count Frequency</option>
              {activeDataset.columns.map((col) => (
                <option key={col} value={col}>{col}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-slate-300 block mb-1">Aggregation</label>
            <select
              value={agg}
              onChange={(e) => setAgg(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
            >
              <option value="sum">Sum</option>
              <option value="mean">Mean / Average</option>
              <option value="count">Count</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={handleApplyCustomChart}
            disabled={loading}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition"
          >
            {loading ? "Rendering..." : "Update Chart"}
          </button>
        </div>
      </div>

      {/* Main Active Chart Display Canvas */}
      {chartData && chartData.error ? (
        <div className="glass-card p-6 rounded-3xl border border-rose-800/80 bg-rose-950/40 text-rose-200 text-xs flex items-center gap-3">
          <Info className="w-5 h-5 text-rose-400 shrink-0" />
          <div>
            <span className="font-bold block">Visualization Notice</span>
            <span>{chartData.error}</span>
          </div>
        </div>
      ) : chartData && (
        <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white">{chartData.title}</h3>
            <span className="text-xs text-indigo-300 bg-indigo-500/10 px-3 py-1 rounded-full border border-indigo-500/20 uppercase font-mono text-[10px]">
              {chartData.chart_type}
            </span>
          </div>

          <div className={`w-full pt-2 overflow-auto min-w-0 ${chartData.chart_type !== "heatmap" ? "h-[500px]" : ""}`}>
            {chartData.chart_type === "heatmap" ? (
              <div className="flex flex-col gap-3 p-2">
                {(!chartData.x || !chartData.z || chartData.x.length === 0) ? (
                  <div className="text-xs text-slate-400 italic text-center py-8">No numeric correlation matrix available for the selected columns.</div>
                ) : (
                  <>
                    {/* Legend */}
                    <div className="flex items-center gap-4 text-[10px] text-slate-400 justify-end px-2">
                      <span className="font-medium text-slate-300">Correlation Legend:</span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded inline-block" style={{ backgroundColor: "rgba(99,102,241,0.9)" }}></span>
                        Strong Positive (+1.0)
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded inline-block" style={{ backgroundColor: "rgba(99,102,241,0.3)" }}></span>
                        Weak / None (0.0)
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded inline-block" style={{ backgroundColor: "rgba(244,63,94,0.9)" }}></span>
                        Strong Negative (−1.0)
                      </span>
                    </div>

                    {/* Column axis label */}
                    <div className="text-center text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
                      ← Column Features (X-Axis) →
                    </div>

                    {/* Main grid with row-axis label */}
                    <div className="flex items-start gap-2">
                      {/* Row axis label */}
                      <div className="flex items-center justify-center shrink-0"
                        style={{ writingMode: "vertical-lr", transform: "rotate(180deg)", height: `${chartData.z.length * 56}px` }}>
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest whitespace-nowrap">
                          ← Row Features (Y-Axis) →
                        </span>
                      </div>

                      {/* Heatmap grid */}
                      <div
                        className="grid gap-1.5 text-xs flex-1"
                        style={{ gridTemplateColumns: `auto repeat(${chartData.x.length}, minmax(64px, 1fr))` }}
                      >
                        {/* Top-left empty corner */}
                        <div className="p-1 text-[9px] text-slate-600 flex items-end justify-end">row \ col</div>

                        {/* Column Headers */}
                        {chartData.x.map((colHeader: string) => (
                          <div
                            key={`col-${colHeader}`}
                            className="px-2 py-1.5 font-bold text-center text-indigo-300 text-[10px] bg-indigo-950/60 rounded-lg border border-indigo-800/60 truncate"
                            title={`Column: ${colHeader}`}
                          >
                            {colHeader}
                          </div>
                        ))}

                        {/* Rows */}
                        {chartData.z.map((row: number[], rIdx: number) => (
                          <React.Fragment key={`row-${rIdx}`}>
                            {/* Row Header */}
                            <div
                              className="px-2 py-1.5 font-bold text-right text-indigo-300 text-[10px] bg-indigo-950/60 rounded-lg border border-indigo-800/60 flex items-center justify-end truncate"
                              title={`Row: ${chartData.y[rIdx]}`}
                            >
                              {chartData.y[rIdx]}
                            </div>

                            {/* Cells */}
                            {row.map((val: number, cIdx: number) => {
                              const safeVal = val || 0;
                              const absVal = Math.abs(safeVal);
                              const isPositive = safeVal >= 0;
                              const isSelf = rIdx === cIdx;
                              const rowName = chartData.y[rIdx];
                              const colName = chartData.x[cIdx];
                              return (
                                <div
                                  key={`cell-${rIdx}-${cIdx}`}
                                  className="rounded-lg text-center font-mono font-bold text-[11px] transition-transform hover:scale-105 border flex flex-col items-center justify-center gap-0.5 cursor-default shadow"
                                  style={{
                                    height: "52px",
                                    backgroundColor: isSelf
                                      ? "rgba(99,102,241,1)"
                                      : isPositive
                                      ? `rgba(99,102,241,${Math.max(0.18, absVal)})`
                                      : `rgba(244,63,94,${Math.max(0.18, absVal)})`,
                                    borderColor: isSelf ? "rgba(165,180,252,0.6)" : "rgba(51,65,85,0.5)",
                                    color: "#ffffff"
                                  }}
                                  title={`${rowName} vs ${colName}: ${safeVal > 0 ? "+" : ""}${safeVal}`}
                                >
                                  <span className="leading-none">{safeVal > 0 ? `+${safeVal}` : safeVal}</span>
                                  {!isSelf && (
                                    <span className="text-[8px] opacity-70 leading-none truncate max-w-full px-1">
                                      {rowName.length > 5 ? rowName.substring(0, 5) + "…" : rowName}×{colName.length > 5 ? colName.substring(0, 5) + "…" : colName}
                                    </span>
                                  )}
                                  {isSelf && (
                                    <span className="text-[8px] opacity-80 leading-none">self</span>
                                  )}
                                </div>
                              );
                            })}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : chartData.chart_type === "pie" ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Tooltip
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", color: "#fff" }}
                    formatter={(val: any) => [typeof val === "number" ? val.toLocaleString() : val, "Value"]}
                  />
                  <Legend verticalAlign="bottom" height={36} wrapperStyle={{ color: '#cbd5e1', fontSize: '11px' }} />
                  <Pie
                    data={chartData.data}
                    dataKey={chartData.y_key}
                    nameKey={chartData.x_key}
                    cx="50%"
                    cy="45%"
                    outerRadius={105}
                    innerRadius={45}
                    paddingAngle={4}
                    label={({ name, percent }: any) => `${name || 'Item'}: ${((percent || 0) * 100).toFixed(0)}%`}
                    isAnimationActive={false}
                  >
                    {chartData.data.map((_: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            ) : chartData.chart_type === "scatter" ? (
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 10, right: 30, bottom: 20, left: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis
                    type="number"
                    dataKey={chartData.x_key}
                    name={chartData.x_key}
                    stroke="#64748b"
                    fontSize={11}
                  />
                  <YAxis
                    type="number"
                    dataKey={chartData.y_key}
                    name={chartData.y_key}
                    stroke="#64748b"
                    fontSize={11}
                  />
                  <Tooltip
                    cursor={{ strokeDasharray: '3 3' }}
                    contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", color: "#fff" }}
                  />
                  <Scatter name={chartData.title} data={chartData.data} fill="#a855f7" />
                </ScatterChart>
              </ResponsiveContainer>
            ) : chartData.chart_type === "histogram" ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData.data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="bin" stroke="#64748b" fontSize={10} />
                  <YAxis stroke="#64748b" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px" }} />
                  <Bar dataKey="frequency" fill="#10b981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : chartData.chart_type === "box" ? (
              <div className="h-full flex flex-col space-y-4">
                {chartData.summary && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                    <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 block uppercase">Min</span>
                      <span className="text-sm font-bold text-white">{chartData.summary.min}</span>
                    </div>
                    <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 block uppercase">Q1 (25%)</span>
                      <span className="text-sm font-bold text-indigo-400">{chartData.summary.q1}</span>
                    </div>
                    <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 block uppercase">Median</span>
                      <span className="text-sm font-bold text-emerald-400">{chartData.summary.median}</span>
                    </div>
                    <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 block uppercase">Q3 (75%)</span>
                      <span className="text-sm font-bold text-indigo-400">{chartData.summary.q3}</span>
                    </div>
                    <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 block uppercase">Max</span>
                      <span className="text-sm font-bold text-white">{chartData.summary.max}</span>
                    </div>
                    <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 block uppercase">Mean</span>
                      <span className="text-sm font-bold text-purple-400">{chartData.summary.mean}</span>
                    </div>
                    <div className="bg-slate-900/90 p-3 rounded-xl border border-slate-800 text-center">
                      <span className="text-[10px] text-slate-400 block uppercase">Outliers</span>
                      <span className="text-sm font-bold text-amber-400">{chartData.summary.outliers}</span>
                    </div>
                  </div>
                )}
                {chartData.data && chartData.data.length > 0 ? (
                  <ResponsiveContainer width="100%" height="80%">
                    <BarChart data={chartData.data}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="category" stroke="#64748b" fontSize={11} />
                      <YAxis stroke="#64748b" fontSize={11} />
                      <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px" }} />
                      <Bar dataKey="median" name="Median Value" fill="#8b5cf6" radius={[6, 6, 0, 0]} isAnimationActive={false} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-xs text-slate-400 italic">
                    Five-number statistical box plot summary calculated above. Select a categorical X-Axis column for group comparison.
                  </div>
                )}
              </div>
            ) : chartData.chart_type === "line" ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData.data}>
                  <defs>
                    <linearGradient id="lineColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey={chartData.x_key} stroke="#64748b" fontSize={11} tick={{ fontSize: 10 }} tickMargin={8} minTickGap={15} />
                  <YAxis stroke="#64748b" fontSize={11} width={45} tickFormatter={(value) => value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value} />
                  <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px" }} />
                  <Area type="monotone" dataKey={chartData.y_key} stroke="#6366f1" fillOpacity={1} fill="url(#lineColor)" isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData.data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey={chartData.x_key} stroke="#64748b" fontSize={11} tick={{ fontSize: 10 }} tickMargin={8} minTickGap={15} />
                  <YAxis stroke="#64748b" fontSize={11} width={45} tickFormatter={(value) => value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value} />
                  <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px" }} />
                  <Bar dataKey={chartData.y_key} fill="#6366f1" radius={[6, 6, 0, 0]} isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

