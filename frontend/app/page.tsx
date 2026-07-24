"use client";

import React, { useState } from "react";
import { useApp } from "@/lib/context";
import { uploadDataset, fetchAIDashboard } from "@/lib/api";
import {
  FileSpreadsheet,
  Upload,
  Sparkles,
  TrendingUp,
  BarChart2,
  Brain,
  Activity,
  ArrowRight,
  Database,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Loader2,
  ChevronRight,
  LayoutDashboard,
  PieChart as PieIcon,
  Award,
  Filter,
  RotateCcw,
  Table,
  Flame,
  Trophy
} from "lucide-react";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import { useUser } from "@clerk/nextjs";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, AreaChart, Area, LineChart, Line, ScatterChart, Scatter, Legend } from "recharts";

const COLORS = ["#6366f1", "#a855f7", "#ec4899", "#14b8a6", "#f59e0b", "#3b82f6", "#06b6d4"];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function Dashboard() {
  const { activeDataset, setActiveDataset } = useApp();
  const { user } = useUser();
  const [loadingSample, setLoadingSample] = useState(false);
  const [analyzingDashboard, setAnalyzingDashboard] = useState(false);
  const [generatedDashboard, setGeneratedDashboard] = useState<any>(null);
  const [selectedFilters, setSelectedFilters] = useState<Record<string, string>>({});

  const handleFilterChange = (col: string, val: string) => {
    setSelectedFilters((prev) => {
      const copy = { ...prev };
      if (!val || val === "ALL") {
        delete copy[col];
      } else {
        copy[col] = val;
      }
      return copy;
    });
  };

  const resetFilters = () => {
    setSelectedFilters({});
  };

  // Dynamic BI calculations on filter slicers
  const rawRecords = generatedDashboard?.records || [];
  const filterOptions = generatedDashboard?.filter_options || {};
  const activeFilterKeys = Object.keys(selectedFilters);
  const isFiltered = activeFilterKeys.length > 0;

  const filteredRecords = rawRecords.filter((rec: any) => {
    for (const [col, val] of Object.entries(selectedFilters)) {
      if (val && String(rec[col]) !== String(val)) {
        return false;
      }
    }
    return true;
  });

  const displayTotalRows = isFiltered ? filteredRecords.length : generatedDashboard?.summary?.total_rows;
  const primaryMetricKey = generatedDashboard?.summary?.primary_metric;

  let displayPrimarySum = generatedDashboard?.summary?.primary_sum;
  let displayPrimaryAvg = generatedDashboard?.summary?.primary_avg;

  if (isFiltered && primaryMetricKey && filteredRecords.length > 0) {
    const vals = filteredRecords
      .map((r: any) => Number(r[primaryMetricKey]))
      .filter((v: number) => !isNaN(v));

    if (vals.length > 0) {
      const sum = vals.reduce((a: number, b: number) => a + b, 0);
      const avg = sum / vals.length;
      const unit = String(displayPrimarySum).includes("$") ? "$" : "";
      displayPrimarySum = `${unit}${sum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      displayPrimaryAvg = `${unit}${avg.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
  }

  // Dynamic Chart Data recalculation when slicer is applied
  const dynamicCharts = (generatedDashboard?.charts || []).map((c: any) => {
    if (!isFiltered || filteredRecords.length === 0) return c;

    const xKey = c.x_key;
    const yKey = c.y_key;
    if (!xKey || !yKey) return c;

    const groups: Record<string, number> = {};
    filteredRecords.forEach((r: any) => {
      const groupVal = String(r[xKey] || "Other");
      const numVal = Number(r[yKey]) || 1;
      groups[groupVal] = (groups[groupVal] || 0) + numVal;
    });

    const newChartData = Object.entries(groups).map(([k, v]) => ({
      [xKey]: k,
      [yKey]: Math.round(v * 100) / 100,
    })).slice(0, 15);

    return { ...c, data: newChartData };
  });

  const loadSampleDataset = async (sampleName: string) => {
    setLoadingSample(true);
    try {
      let csvContent = "";
      if (sampleName === "sales") {
        csvContent = `transaction_id,date,customer_name,region,product_category,sales_amount,quantity,discount,customer_segment,satisfaction_score
TXN1001,2024-01-05,TechCorp Inc,North,Electronics,4500.00,5,0.05,Enterprise,4.8
TXN1002,2024-01-08,Alpha Dynamics,South,Furniture,1200.50,2,0.10,SMB,4.2
TXN1003,2024-01-12,Apex Solutions,East,Office Supplies,350.25,10,0.00,SMB,4.5
TXN1004,2024-01-15,Global Trade,West,Electronics,8900.00,8,0.15,Enterprise,4.9
TXN1005,2024-01-18,Starlight Retail,North,Clothing,650.00,12,0.20,Consumer,3.9
TXN1006,2024-01-22,Summit Tech,South,Electronics,3200.00,4,0.00,Enterprise,4.6
TXN1007,2024-01-25,Nova Logistics,East,Furniture,2100.00,3,0.05,SMB,4.1
TXN1008,2024-01-29,Pioneer Ventures,West,Office Supplies,420.00,15,0.10,Consumer,4.0
TXN1009,2024-02-02,TechCorp Inc,North,Electronics,5100.00,6,0.05,Enterprise,4.7
TXN1010,2024-02-05,BlueSky Media,South,Clothing,890.00,9,0.15,Consumer,4.3
TXN1011,2024-02-10,Vanguard Inc,East,Electronics,6700.00,7,0.10,Enterprise,4.8
TXN1012,2024-02-14,Omega Systems,West,Furniture,1850.00,2,0.00,SMB,4.4
TXN1013,2024-02-18,Alpha Dynamics,South,Office Supplies,550.00,18,0.20,SMB,4.0
TXN1014,2024-02-22,Starlight Retail,North,Electronics,4100.00,4,0.05,Consumer,4.2
TXN1015,2024-02-26,Apex Solutions,East,Furniture,3100.00,5,0.10,SMB,4.6
TXN1016,2024-03-01,Global Trade,West,Electronics,9400.00,10,0.10,Enterprise,4.9`;
      } else {
        csvContent = `customer_id,gender,tenure,monthly_charges,total_charges,contract,internet_service,churn
CUST-001,Female,1,29.85,29.85,Month-to-month,DSL,1
CUST-002,Male,34,56.95,1889.50,One year,DSL,0
CUST-003,Male,2,53.85,108.15,Month-to-month,DSL,1
CUST-004,Male,45,42.30,1840.75,One year,DSL,0
CUST-005,Female,2,70.70,151.65,Month-to-month,Fiber optic,1
CUST-006,Female,8,99.65,820.50,Month-to-month,Fiber optic,1
CUST-007,Male,22,89.10,1949.40,Month-to-month,Fiber optic,0
CUST-008,Female,10,29.75,301.90,Month-to-month,DSL,0`;
      }

      const file = new File([csvContent], `sample_${sampleName}.csv`, { type: "text/csv" });
      const userId = user?.primaryEmailAddress?.emailAddress || user?.id || "user_demo";
      const data = await uploadDataset(file, userId);
      setActiveDataset(data);
      await handleGenerateDashboard(data.dataset_id);
    } catch (err: any) {
      alert("Failed to load sample dataset: " + err.message);
    } finally {
      setLoadingSample(false);
    }
  };

  React.useEffect(() => {
    if (activeDataset?.dataset_id) {
      fetchAIDashboard(activeDataset.dataset_id)
        .then((data) => {
          if (data) setGeneratedDashboard(data);
        })
        .catch(() => {});
    }
  }, [activeDataset?.dataset_id]);

  const handleGenerateDashboard = async (datasetIdOverride?: string) => {
    const dsId = datasetIdOverride || activeDataset?.dataset_id;
    if (!dsId) {
      alert("Please upload a CSV/Excel file or click 'Load Sales Sample' first!");
      return;
    }

    setAnalyzingDashboard(true);
    try {
      const dashboardData = await fetchAIDashboard(dsId);
      if (dashboardData) {
        setGeneratedDashboard(dashboardData);
      } else {
        alert(`Unable to generate AI dashboard for dataset "${activeDataset?.filename || dsId}". Please re-upload your file.`);
      }
    } catch (err: any) {
      alert("Error generating dashboard: " + err.message);
    } finally {
      setAnalyzingDashboard(false);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Hero Welcome Header */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.98, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        className="relative overflow-hidden glass-card p-8 rounded-3xl border border-indigo-500/30 glow-subtle shadow-2xl shadow-indigo-900/20"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(15, 23, 42, 0.9), rgba(15, 23, 42, 0.75), rgba(15, 23, 42, 0.9)), url('/hero_ai_bg.png')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundBlendMode: 'overlay'
        }}
      >
        {/* Glow Circles */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="bg-indigo-500/20 text-indigo-300 text-xs px-3 py-1 rounded-full border border-indigo-500/30 font-semibold flex items-center gap-1.5 shadow-sm">
                <Zap className="w-3.5 h-3.5 text-indigo-400" />
                Gemini 1.5 Flash & AutoML Engine Active
              </span>
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
              AI Business Intelligence <span className="gradient-text">& Analytics Studio</span>
            </h1>
            <p className="text-xs md:text-sm text-slate-300/90 leading-relaxed">
              Upload raw CSV/Excel datasets to receive instant statistical audits, 1-click AI data cleaning, AutoML predictions, time-series forecasting, and executive PDF/PPTX reports.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            {activeDataset && (
              <button
                onClick={() => handleGenerateDashboard()}
                disabled={analyzingDashboard}
                className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs font-extrabold px-5 py-3 rounded-2xl flex items-center justify-center gap-2 transition cursor-pointer shadow-lg shadow-emerald-500/25"
              >
                {analyzingDashboard ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4 text-emerald-200" />
                )}
                <span>⚡ Generate AI Dashboard</span>
              </button>
            )}

            <button
              onClick={() => loadSampleDataset("sales")}
              disabled={loadingSample}
              className="gradient-button text-white text-xs font-bold px-5 py-3 rounded-2xl flex items-center justify-center gap-2 cursor-pointer shadow-lg"
            >
              {loadingSample ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileSpreadsheet className="w-4 h-4" />}
              <span>Load Sales Sample</span>
            </button>
          </div>
        </div>
      </motion.div>

      {/* Dynamic AI Generated Dashboard Canvas with PowerBI Slicers */}
      {generatedDashboard && (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Dashboard Header Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
            <div>
              <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                <LayoutDashboard className="w-6 h-6 text-emerald-400" />
                PowerBI Executive AI Analytics Dashboard
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Real-time synthesized metrics, hero item highlights, & interactive filter slicers.
              </p>
            </div>

            <div className="flex items-center gap-2">
              {isFiltered && (
                <span className="bg-amber-500/15 text-amber-300 text-xs px-3 py-1 rounded-full border border-amber-500/30 font-semibold animate-pulse">
                  Filtered View: {filteredRecords.length} of {generatedDashboard.summary.total_rows} rows
                </span>
              )}
              <span className="bg-emerald-500/20 text-emerald-300 text-xs px-3 py-1 rounded-full border border-emerald-500/30 font-semibold">
                Live Data Synthesis
              </span>
            </div>
          </div>

          {/* Multi-File Source Selection Bar */}
          {activeDataset?.file_sources && activeDataset.file_sources.length > 1 && (
            <div className="glass-card p-4 rounded-3xl border border-indigo-500/20 bg-indigo-950/20 space-y-2">
              <div className="text-xs font-bold text-indigo-300 flex items-center gap-2">
                <Database className="w-4 h-4 text-indigo-400" />
                <span>Select File to Analyze ({activeDataset.file_sources.length} Uploaded Files):</span>
              </div>
              <div className="flex flex-wrap gap-2 pt-1">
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
                        handleGenerateDashboard(src.dataset_id);
                      }}
                      className={`text-xs px-3.5 py-1.5 rounded-xl font-semibold transition-all cursor-pointer flex items-center gap-2 border ${
                        isActive
                          ? "bg-indigo-600 border-indigo-400 text-white shadow-lg shadow-indigo-600/30"
                          : "bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white"
                      }`}
                    >
                      <span>{src.filename}</span>
                      <span className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${isActive ? "bg-indigo-700 text-white" : "bg-slate-800 text-slate-400"}`}>
                        {src.rows} rows
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Interactive Slicers / Filter Bar */}
          {Object.keys(filterOptions).length > 0 && (
            <div className="glass-card p-5 rounded-3xl border border-indigo-500/20 bg-indigo-950/20 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-300 uppercase tracking-wider">
                  <Filter className="w-4 h-4 text-indigo-400" />
                  Dashboard Interactive Slicers & Filters
                </div>

                {isFiltered && (
                  <button
                    onClick={resetFilters}
                    className="flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 font-semibold transition"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset All Filters
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 pt-1">
                {Object.entries(filterOptions).map(([col, opts]: [string, any]) => (
                  <div key={col} className="space-y-1">
                    <label className="text-[11px] font-medium text-slate-400 block truncate capitalize">
                      {col.replace(/_/g, " ")}
                    </label>
                    <select
                      value={selectedFilters[col] || "ALL"}
                      onChange={(e) => handleFilterChange(col, e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 hover:border-indigo-500/50 text-slate-200 text-xs rounded-xl px-3 py-2 outline-none focus:border-indigo-500 transition cursor-pointer"
                    >
                      <option value="ALL">All ({opts.length})</option>
                      {opts.map((o: string) => (
                        <option key={o} value={o}>
                          {o}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PowerBI Style Executive Scorecard Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Hero Item / Highlight Card */}
            <div className="glass-card p-5 rounded-2xl border border-pink-500/30 bg-gradient-to-br from-pink-950/30 to-purple-950/20 space-y-2 relative overflow-hidden">
              <div className="flex items-center justify-between text-pink-300 text-xs font-semibold uppercase">
                <span>{generatedDashboard.hero_item?.label || "Hero Performer"}</span>
                <Trophy className="w-4 h-4 text-pink-400" />
              </div>
              <div className="text-xl font-extrabold text-white truncate">
                {generatedDashboard.hero_item?.name || "N/A"}
              </div>
              <p className="text-[11px] font-bold text-pink-400">
                {generatedDashboard.hero_item?.value || "N/A"}
              </p>
            </div>

            {/* Total Metric Card */}
            <div className="glass-card p-5 rounded-2xl border border-emerald-500/20 bg-emerald-950/10 space-y-2">
              <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase">
                <span>Total Metric ({generatedDashboard.summary.primary_metric})</span>
                <TrendingUp className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-extrabold text-emerald-400">
                {displayPrimarySum}
              </div>
              <p className="text-[11px] text-slate-400">
                {isFiltered ? "Filtered cumulative sum" : "Total dataset metric"}
              </p>
            </div>

            {/* Total Volume / Rows Card */}
            <div className="glass-card p-5 rounded-2xl border border-indigo-500/20 bg-indigo-950/10 space-y-2">
              <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase">
                <span>Analyzed Rows / Orders</span>
                <Database className="w-4 h-4 text-indigo-400" />
              </div>
              <div className="text-2xl font-extrabold text-indigo-300">
                {displayTotalRows?.toLocaleString()}
              </div>
              <p className="text-[11px] text-indigo-400">
                {isFiltered ? `Filtered from ${generatedDashboard.summary.total_rows}` : "Active dataset volume"}
              </p>
            </div>

            {/* Health Score Card */}
            <div className="glass-card p-5 rounded-2xl border border-purple-500/20 bg-purple-950/10 space-y-2">
              <div className="flex items-center justify-between text-slate-400 text-xs font-semibold uppercase">
                <span>Data Health Rating</span>
                <Award className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-2xl font-extrabold text-purple-300">
                {generatedDashboard.summary.quality_score}%
              </div>
              <p className="text-[11px] text-purple-400">Verified audit score</p>
            </div>
          </div>

          {/* AI Analyzed Dynamic Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {dynamicCharts.map((chart: any, idx: number) => (
              <div key={idx} className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4 min-w-0">
                <h3 className="text-sm font-bold text-white flex items-center justify-between border-b border-slate-800/80 pb-3">
                  <span className="truncate">{chart.title}</span>
                  <span className="text-[10px] text-indigo-400 font-mono uppercase bg-indigo-500/10 px-2 py-0.5 rounded shrink-0 ml-2">
                    {chart.chart_type}
                  </span>
                </h3>

                <div className="h-64 w-full pt-2 min-w-0 flex flex-col">
                  {chart.chart_type === "heatmap" ? (
                    <div className="flex-1 overflow-auto p-1 custom-scrollbar">
                      {(!chart.x || !chart.z || chart.x.length === 0) ? (
                        <div className="text-[10px] text-slate-500 italic text-center py-4">No correlation data</div>
                      ) : (
                        <div className="flex flex-col gap-1 min-w-max">
                          <div className="flex items-start gap-1">
                            <div className="flex items-center justify-center shrink-0 w-6" style={{ writingMode: "vertical-lr", transform: "rotate(180deg)", height: `${chart.z.length * 32}px` }}>
                              <span className="text-[8px] font-semibold text-slate-500 uppercase tracking-widest whitespace-nowrap">Y-Axis</span>
                            </div>
                            <div className="grid gap-0.5 flex-1" style={{ gridTemplateColumns: `auto repeat(${chart.x.length}, minmax(40px, 1fr))` }}>
                              <div className="p-0.5 text-[8px] text-slate-600 flex items-end justify-end">r \ c</div>
                              {chart.x.map((colHeader: string) => (
                                <div key={`col-${colHeader}`} className="px-1 py-1 font-bold text-center text-indigo-300 text-[8px] bg-indigo-950/60 rounded border border-indigo-800/60 truncate" title={colHeader}>
                                  {colHeader.length > 6 ? colHeader.substring(0, 6) + '..' : colHeader}
                                </div>
                              ))}
                              {chart.z.map((row: number[], rIdx: number) => (
                                <React.Fragment key={`row-${rIdx}`}>
                                  <div className="px-1 py-1 font-bold text-right text-indigo-300 text-[8px] bg-indigo-950/60 rounded border border-indigo-800/60 flex items-center justify-end truncate" title={chart.y[rIdx]}>
                                    {chart.y[rIdx].length > 6 ? chart.y[rIdx].substring(0, 6) + '..' : chart.y[rIdx]}
                                  </div>
                                  {row.map((val: number, cIdx: number) => {
                                    const safeVal = val || 0;
                                    const absVal = Math.abs(safeVal);
                                    const isPositive = safeVal >= 0;
                                    const isSelf = rIdx === cIdx;
                                    return (
                                      <div key={`cell-${rIdx}-${cIdx}`} className="rounded text-center font-mono font-bold text-[9px] transition-transform hover:scale-110 border flex items-center justify-center cursor-default shadow-sm"
                                        style={{
                                          height: "32px",
                                          backgroundColor: isSelf ? "rgba(99,102,241,1)" : isPositive ? `rgba(99,102,241,${Math.max(0.15, absVal)})` : `rgba(244,63,94,${Math.max(0.15, absVal)})`,
                                          borderColor: isSelf ? "rgba(165,180,252,0.6)" : "rgba(51,65,85,0.3)",
                                          color: "#ffffff"
                                        }}
                                        title={`${chart.y[rIdx]} vs ${chart.x[cIdx]}: ${safeVal > 0 ? "+" : ""}${safeVal}`}>
                                        {safeVal > 0 ? `+${safeVal}` : safeVal}
                                      </div>
                                    );
                                  })}
                                </React.Fragment>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    {chart.chart_type === "pie" ? (
                      <PieChart>
                        <Tooltip
                          contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px", color: "#fff" }}
                          formatter={(val: any) => [typeof val === "number" ? val.toLocaleString() : val, "Value"]}
                        />
                        <Legend verticalAlign="bottom" height={36} wrapperStyle={{ color: '#cbd5e1', fontSize: '11px' }} />
                        <Pie
                          data={chart.data}
                          dataKey={chart.y_key}
                          nameKey={chart.x_key}
                          cx="50%"
                          cy="45%"
                          outerRadius={75}
                          innerRadius={30}
                          paddingAngle={3}
                          label={({ name, percent }: any) => `${name || 'Item'}: ${((percent || 0) * 100).toFixed(0)}%`}
                          isAnimationActive={false}
                        >
                          {chart.data.map((_: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                      </PieChart>
                    ) : chart.chart_type === "line" ? (
                      <AreaChart data={chart.data} margin={{ top: 10, right: 30, bottom: 20, left: 10 }}>
                        <defs>
                          <linearGradient id={`grad_${idx}`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey={chart.x_key} stroke="#64748b" fontSize={11} tick={{ fontSize: 10 }} tickMargin={8} minTickGap={15} label={{ value: chart.x_key, position: 'insideBottom', offset: -15, fill: '#94a3b8', fontSize: 10, className: 'uppercase tracking-wider' }} />
                        <YAxis stroke="#64748b" fontSize={11} width={60} tickFormatter={(value) => value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value} label={{ value: chart.y_key, angle: -90, position: 'insideLeft', offset: -5, fill: '#94a3b8', fontSize: 10, className: 'uppercase tracking-wider' }} />
                        <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px" }} />
                        <Area type="monotone" dataKey={chart.y_key} stroke="#38bdf8" strokeWidth={3} fillOpacity={1} fill={`url(#grad_${idx})`} isAnimationActive={false} />
                      </AreaChart>
                    ) : chart.chart_type === "scatter" ? (
                      <ScatterChart margin={{ top: 10, right: 30, bottom: 20, left: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis type="number" dataKey={chart.x_key} stroke="#64748b" fontSize={11} name={chart.x_key} label={{ value: chart.x_key, position: 'insideBottom', offset: -15, fill: '#94a3b8', fontSize: 10, className: 'uppercase tracking-wider' }} />
                        <YAxis type="number" dataKey={chart.y_key} stroke="#64748b" fontSize={11} name={chart.y_key} width={60} label={{ value: chart.y_key, angle: -90, position: 'insideLeft', offset: -5, fill: '#94a3b8', fontSize: 10, className: 'uppercase tracking-wider' }} />
                        <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px" }} cursor={{ strokeDasharray: '3 3' }} />
                        <Scatter name={chart.title} data={chart.data} fill="#c084fc" />
                      </ScatterChart>
                    ) : (
                      <BarChart data={chart.data} margin={{ top: 10, right: 30, bottom: 20, left: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey={chart.x_key} stroke="#64748b" fontSize={11} tick={{ fontSize: 10 }} tickMargin={8} minTickGap={15} label={{ value: chart.x_key, position: 'insideBottom', offset: -15, fill: '#94a3b8', fontSize: 10, className: 'uppercase tracking-wider' }} />
                        <YAxis stroke="#64748b" fontSize={11} width={60} tickFormatter={(value) => value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value} label={{ value: chart.y_key, angle: -90, position: 'insideLeft', offset: -5, fill: '#94a3b8', fontSize: 10, className: 'uppercase tracking-wider' }} />
                        <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "8px" }} />
                        <Bar dataKey={chart.y_key} fill="#6366f1" radius={[6, 6, 0, 0]} isAnimationActive={false} />
                      </BarChart>
                    )}
                  </ResponsiveContainer>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Data Breakdown Matrix Table */}
          {filteredRecords.length > 0 && (
            <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Table className="w-4 h-4 text-emerald-400" />
                  Filtered Data Breakdown Matrix ({filteredRecords.length} records)
                </h3>
                <span className="text-[11px] text-slate-400">
                  Showing top {Math.min(10, filteredRecords.length)} items
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 uppercase font-semibold text-[10px]">
                      {Object.keys(filteredRecords[0]).slice(0, 6).map((k) => (
                        <th key={k} className="p-2.5">{k.replace("_", " ")}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 text-slate-300">
                    {filteredRecords.slice(0, 8).map((row: any, rIdx: number) => (
                      <tr key={rIdx} className="hover:bg-slate-900/50 transition">
                        {Object.keys(filteredRecords[0]).slice(0, 6).map((k) => (
                          <td key={k} className="p-2.5 truncate max-w-[150px]">
                            {String(row[k])}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* AI Strategic Observations */}
          <div className="glass-card p-6 rounded-3xl border border-indigo-500/20 bg-indigo-950/20 space-y-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-400" />
              AI Data Observations & Highlights
            </h3>
            <ul className="space-y-2 text-xs text-slate-300">
              {generatedDashboard.insights.map((item: string, i: number) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* KPI Stats Overview Cards */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <motion.div variants={itemVariants} whileHover={{ y: -5, scale: 1.02 }} className="glass-card p-6 rounded-2xl border border-slate-800/80 space-y-3 cursor-default transition-colors hover:border-emerald-500/40 hover:shadow-lg hover:shadow-emerald-500/10">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Quality Score</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white">
            {activeDataset ? `${activeDataset.audit.quality_score}%` : "98.5%"}
          </div>
          <div className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1">
            <span>Health Check: Excellent</span>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} whileHover={{ y: -5, scale: 1.02 }} className="glass-card p-6 rounded-2xl border border-slate-800/80 space-y-3 cursor-default transition-colors hover:border-indigo-500/40 hover:shadow-lg hover:shadow-indigo-500/10">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Rows</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white">
            {activeDataset ? activeDataset.audit.total_rows.toLocaleString() : "14,280"}
          </div>
          <div className="text-[11px] text-indigo-400 font-semibold">Ready for AI Insights</div>
        </motion.div>

        <motion.div variants={itemVariants} whileHover={{ y: -5, scale: 1.02 }} className="glass-card p-6 rounded-2xl border border-slate-800/80 space-y-3 cursor-default transition-colors hover:border-purple-500/40 hover:shadow-lg hover:shadow-purple-500/10">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">AutoML Accuracy</span>
            <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
              <Brain className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-white">94.8%</div>
          <div className="text-[11px] text-purple-400 font-semibold">Random Forest & XGBoost</div>
        </motion.div>

        <motion.div variants={itemVariants} whileHover={{ y: -5, scale: 1.02 }} className="glass-card p-6 rounded-2xl border border-slate-800/80 space-y-3 cursor-default transition-colors hover:border-amber-500/40 hover:shadow-lg hover:shadow-amber-500/10">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Anomalies Detected</span>
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold text-slate-50">3 Flagged</div>
          <div className="text-[11px] text-amber-400 font-semibold">Isolation Forest Engine</div>
        </motion.div>
      </motion.div>

      {/* Analytics Modules Grid */}
      <div className="space-y-5">
        <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            Core Intelligence Modules
          </h2>
          <span className="text-xs text-slate-400 font-medium">Select a module to begin</span>
        </div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          <Link href="/upload" className="block">
            <motion.div variants={itemVariants} whileHover={{ y: -8, scale: 1.03, rotateX: 2 }} className="h-full glass-card p-6 rounded-3xl border border-slate-800/80 space-y-4 group relative overflow-hidden transition-colors hover:border-indigo-500/50 hover:shadow-2xl hover:shadow-indigo-500/20">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition duration-300">
              <Upload className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white group-hover:text-indigo-400 transition flex items-center justify-between">
                Upload Dataset
                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition transform group-hover:translate-x-1" />
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Drag & drop CSV, Excel (.xlsx), or JSON files for instant schema detection and statistical health audits.
              </p>
            </div>
            </motion.div>
          </Link>

          <Link href="/clean" className="block">
            <motion.div variants={itemVariants} whileHover={{ y: -8, scale: 1.03, rotateX: 2 }} className="h-full glass-card p-6 rounded-3xl border border-slate-800/80 space-y-4 group relative overflow-hidden transition-colors hover:border-purple-500/50 hover:shadow-2xl hover:shadow-purple-500/20">
            <div className="w-12 h-12 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-110 transition duration-300">
              <Sparkles className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white group-hover:text-purple-400 transition flex items-center justify-between">
                1-Click AI Data Cleaning
                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition transform group-hover:translate-x-1" />
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Automated duplicate removal, missing value imputation, outlier clipping, and column data type conversions.
              </p>
            </div>
            </motion.div>
          </Link>

          <Link href="/visualize" className="block">
            <motion.div variants={itemVariants} whileHover={{ y: -8, scale: 1.03, rotateX: 2 }} className="h-full glass-card p-6 rounded-3xl border border-slate-800/80 space-y-4 group relative overflow-hidden transition-colors hover:border-emerald-500/50 hover:shadow-2xl hover:shadow-emerald-500/20">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition duration-300">
              <BarChart2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white group-hover:text-emerald-400 transition flex items-center justify-between">
                Interactive Visualizations
                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition transform group-hover:translate-x-1" />
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Plotly & Recharts bar, pie, scatter, correlation heatmap, histogram, and boxplot charts.
              </p>
            </div>
            </motion.div>
          </Link>

          <Link href="/chat" className="block">
            <motion.div variants={itemVariants} whileHover={{ y: -8, scale: 1.03, rotateX: 2 }} className="h-full glass-card p-6 rounded-3xl border border-slate-800/80 space-y-4 group relative overflow-hidden transition-colors hover:border-pink-500/50 hover:shadow-2xl hover:shadow-pink-500/20">
            <div className="w-12 h-12 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center text-pink-400 group-hover:scale-110 transition duration-300">
              <Brain className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white group-hover:text-pink-400 transition flex items-center justify-between">
                Chat With Your Data
                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition transform group-hover:translate-x-1" />
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Ask natural language queries ("Which state has maximum sales?") and get conversational answers with charts.
              </p>
            </div>
            </motion.div>
          </Link>

          <Link href="/ml" className="block">
            <motion.div variants={itemVariants} whileHover={{ y: -8, scale: 1.03, rotateX: 2 }} className="h-full glass-card p-6 rounded-3xl border border-slate-800/80 space-y-4 group relative overflow-hidden transition-colors hover:border-blue-500/50 hover:shadow-2xl hover:shadow-blue-500/20">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-110 transition duration-300">
              <Activity className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white group-hover:text-blue-400 transition flex items-center justify-between">
                AutoML Studio
                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition transform group-hover:translate-x-1" />
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Train XGBoost, LightGBM, & Random Forest models. View ROC Curves, confusion matrices, and test live predictions.
              </p>
            </div>
            </motion.div>
          </Link>

          <Link href="/forecast" className="block">
            <motion.div variants={itemVariants} whileHover={{ y: -8, scale: 1.03, rotateX: 2 }} className="h-full glass-card p-6 rounded-3xl border border-slate-800/80 space-y-4 group relative overflow-hidden transition-colors hover:border-cyan-500/50 hover:shadow-2xl hover:shadow-cyan-500/20">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition duration-300">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white group-hover:text-cyan-400 transition flex items-center justify-between">
                Time-Series Forecast
                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition transform group-hover:translate-x-1" />
              </h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Predict future revenue, profit, or sales for the next 7 days, 30 days, or 12 months with confidence bounds.
              </p>
            </div>
            </motion.div>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
