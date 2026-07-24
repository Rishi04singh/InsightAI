"use client";

import React from "react";
import { ShieldCheck, Users, Database, Activity, FileText, Server, Loader2 } from "lucide-react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function AdminPage() {
  const stats = useQuery(api.projects.getSystemStats);
  const users = useQuery(api.projects.getSystemUsers);
  const systemLogs = useQuery(api.projects.listLogs);

  if (stats === undefined || users === undefined || systemLogs === undefined) {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh] space-y-4">
        <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
        <p className="text-slate-400 text-sm font-semibold">Loading system governance data...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-slate-50 flex items-center gap-2">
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
          <div className="text-lg font-bold text-slate-50">{stats.totalUsers.toLocaleString()} Users</div>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Datasets Uploaded</span>
            <Database className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-lg font-bold text-slate-50">{stats.totalDatasets.toLocaleString()} Datasets</div>
        </div>

        <div className="glass-card p-4 rounded-2xl border border-slate-800 space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Logged Activities</span>
            <Activity className="w-4 h-4 text-pink-400" />
          </div>
          <div className="text-lg font-bold text-slate-50">{stats.totalRequests.toLocaleString()} Events</div>
        </div>
      </div>

      {/* User Management Table */}
      <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden space-y-3">
        <div className="p-4 border-b border-slate-800 font-semibold text-xs text-slate-50 flex items-center justify-between">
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
              {users.map((u: any, idx: number) => (
                <tr key={idx} className="hover:bg-slate-900/40">
                  <td className="p-3 font-semibold text-slate-50 capitalize">{u.name}</td>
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
        <h2 className="text-sm font-bold text-slate-50 flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400" />
          Real-time Audit Execution Timeline
        </h2>

        <div className="space-y-3">
          {systemLogs.length === 0 ? (
            <div className="text-center text-slate-500 text-xs py-4 italic">No activity logs recorded yet.</div>
          ) : (
            systemLogs.map((log: any) => {
              const logDate = new Date(log.timestamp);
              return (
                <div key={log._id} className="flex items-center justify-between bg-slate-900/60 p-3 rounded-xl border border-slate-800 text-xs hover:border-slate-700 transition">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-slate-500 whitespace-nowrap">{logDate.toLocaleTimeString()}</span>
                    <span className="font-semibold text-indigo-400 whitespace-nowrap">{log.action}:</span>
                    <span className="text-slate-300 line-clamp-1" title={log.details}>{log.details}</span>
                  </div>
                  <span className="bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded text-[10px] ml-2 shrink-0">Success</span>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
