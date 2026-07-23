"use client";

import React from "react";
import { ShieldCheck, Users, Database, Activity, FileText, Server } from "lucide-react";

export default function AdminPage() {
  const users = [
    { name: "John Doe", email: "john@enterprise.com", role: "Admin", datasets: 12, status: "Active" },
    { name: "Sarah Jenkins", email: "sarah@bi.io", role: "Analyst", datasets: 8, status: "Active" },
    { name: "Alex Rivers", email: "alex@company.org", role: "User", datasets: 3, status: "Active" },
  ];

  const systemLogs = [
    { time: "16:24:10", action: "Dataset Upload", details: "sample_sales.csv (30 rows) processed." },
    { time: "16:22:05", action: "1-Click Clean", details: "Clipped 2 outliers in quantity column." },
    { time: "16:18:40", action: "AutoML Training", details: "Random Forest trained on product_category target." },
    { time: "16:12:15", action: "PDF Export", details: "insight_ai_report.pdf generated." },
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <ShieldCheck className="w-6 h-6 text-emerald-400" />
          Admin Panel & System Health Governance
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Manage system users, datasets catalog, API rate usage, and real-time backend execution logs.
        </p>
      </div>

      {/* Health Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">FastAPI Engine</span>
            <Server className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-lg font-bold text-emerald-400">Online 100%</div>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Total Registered Users</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-lg font-bold text-white">1,240 Users</div>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Datasets Uploaded</span>
            <Database className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-lg font-bold text-white">4,890 Datasets</div>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Gemini API Requests</span>
            <Activity className="w-4 h-4 text-pink-400" />
          </div>
          <div className="text-lg font-bold text-white">18,420 Requests</div>
        </div>
      </div>

      {/* User Management Table */}
      <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden space-y-3">
        <div className="p-4 border-b border-slate-800 font-semibold text-xs text-white flex items-center justify-between">
          <span>Registered System Users</span>
          <button className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold">
            + Add New User
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/80 text-slate-400 font-medium">
              <tr>
                <th className="p-3">User Name</th>
                <th className="p-3">Email Address</th>
                <th className="p-3">Role</th>
                <th className="p-3">Uploaded Datasets</th>
                <th className="p-3">Account Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              {users.map((u, idx) => (
                <tr key={idx} className="hover:bg-slate-900/40">
                  <td className="p-3 font-semibold text-white">{u.name}</td>
                  <td className="p-3 font-mono text-slate-400">{u.email}</td>
                  <td className="p-3 font-semibold text-indigo-400">{u.role}</td>
                  <td className="p-3">{u.datasets}</td>
                  <td className="p-3">
                    <span className="bg-emerald-950/80 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded text-[10px] font-semibold">
                      {u.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Real-time System Audit Logs */}
      <div className="glass-card p-6 rounded-3xl border border-slate-800 space-y-4">
        <h2 className="text-sm font-bold text-white flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          Real-time Audit Execution Timeline
        </h2>

        <div className="space-y-3">
          {systemLogs.map((log, i) => (
            <div key={i} className="flex items-center justify-between bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-xs">
              <div className="flex items-center gap-3">
                <span className="font-mono text-slate-500">{log.time}</span>
                <span className="font-semibold text-indigo-400">{log.action}:</span>
                <span className="text-slate-300">{log.details}</span>
              </div>
              <span className="bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded text-[10px]">Success</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
