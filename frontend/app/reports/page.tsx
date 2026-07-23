"use client";

import React, { useState } from "react";
import { useApp } from "@/lib/context";
import { downloadReport } from "@/lib/api";
import { FileText, Download, Presentation, FileSpreadsheet, Sparkles, CheckCircle2 } from "lucide-react";

export default function ReportsPage() {
  const { activeDataset, apiKey } = useApp();
  const [reportTitle, setReportTitle] = useState("InsightAI Executive Intelligence Report");
  const [downloadingFormat, setDownloadingFormat] = useState<string | null>(null);

  if (!activeDataset) {
    return (
      <div className="glass-card p-12 rounded-3xl text-center max-w-md mx-auto space-y-4 my-12">
        <FileText className="w-12 h-12 text-indigo-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">No Dataset Active</h2>
        <p className="text-xs text-slate-400">Please upload a dataset first to generate formatted downloadable reports.</p>
      </div>
    );
  }

  const handleExport = async (format: "pdf" | "pptx" | "excel") => {
    setDownloadingFormat(format);
    try {
      await downloadReport({
        dataset_id: activeDataset.dataset_id,
        format: format,
        title: reportTitle,
        api_key: apiKey,
      });
    } catch (err: any) {
      alert("Error generating report file: " + err.message);
    } finally {
      setDownloadingFormat(null);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <FileText className="w-6 h-6 text-indigo-400" />
          Automated Enterprise Report Generator
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Export publication-ready PDF reports, editable PowerPoint (.pptx) slide decks, and formatted Excel (.xlsx) workbooks.
        </p>
      </div>

      {/* Report Customization Form */}
      <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
        <h2 className="text-sm font-bold text-white border-b border-slate-800 pb-3">
          Report Settings & Metadata
        </h2>
        <div>
          <label className="text-xs text-slate-300 block mb-1">Document Title</label>
          <input
            type="text"
            value={reportTitle}
            onChange={(e) => setReportTitle(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Export Options Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* PDF Option */}
        <div className="glass-card glass-card-hover p-6 rounded-3xl border border-slate-800 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-950/60 border border-indigo-800/50 flex items-center justify-center text-indigo-400">
              <FileText className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">PDF Executive Document</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Complete multi-page PDF document featuring executive summary, statistical quality audit, key findings, and recommendations.
            </p>
          </div>

          <button
            onClick={() => handleExport("pdf")}
            disabled={downloadingFormat !== null}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-lg shadow-indigo-600/30 flex items-center justify-center gap-2 transition"
          >
            <Download className="w-4 h-4" />
            <span>{downloadingFormat === "pdf" ? "Generating PDF..." : "Download PDF Report"}</span>
          </button>
        </div>

        {/* PowerPoint Option */}
        <div className="glass-card glass-card-hover p-6 rounded-3xl border border-slate-800 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-purple-950/60 border border-purple-800/50 flex items-center justify-center text-purple-400">
              <Presentation className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">PowerPoint Slide Deck (.pptx)</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              3-slide editable presentation deck ready for executive board meetings and stakeholder presentations.
            </p>
          </div>

          <button
            onClick={() => handleExport("pptx")}
            disabled={downloadingFormat !== null}
            className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-lg shadow-purple-600/30 flex items-center justify-center gap-2 transition"
          >
            <Download className="w-4 h-4" />
            <span>{downloadingFormat === "pptx" ? "Generating Presentation..." : "Download PPTX Slides"}</span>
          </button>
        </div>

        {/* Excel Option */}
        <div className="glass-card glass-card-hover p-6 rounded-3xl border border-slate-800 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-950/60 border border-emerald-800/50 flex items-center justify-center text-emerald-400">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-white">Excel Summary Workbook (.xlsx)</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Structured multi-tab Excel file with cleaned dataset rows and statistical quality audit scorecards.
            </p>
          </div>

          <button
            onClick={() => handleExport("excel")}
            disabled={downloadingFormat !== null}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 flex items-center justify-center gap-2 transition"
          >
            <Download className="w-4 h-4" />
            <span>{downloadingFormat === "excel" ? "Building Excel..." : "Download Excel File"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
