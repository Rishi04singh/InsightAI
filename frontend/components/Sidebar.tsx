"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/lib/context";
import {
  LayoutDashboard,
  Upload,
  Sparkles,
  BarChart3,
  MessageSquare,
  Lightbulb,
  Cpu,
  TrendingUp,
  ShieldAlert,
  FileText,
  Wrench,
  ShieldCheck,
  BrainCircuit,
  ChevronRight,
  X
} from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();
  const { t, isMobileMenuOpen, setIsMobileMenuOpen } = useApp();

  const NAV_ITEMS = [
    { key: "dashboard", name: t("dashboard"), href: "/", icon: LayoutDashboard },
    { key: "upload", name: t("upload"), href: "/upload", icon: Upload },
    { key: "clean", name: t("clean"), href: "/clean", icon: Sparkles },
    { key: "visualize", name: t("visualize"), href: "/visualize", icon: BarChart3 },
    { key: "chat", name: t("chat"), href: "/chat", icon: MessageSquare },
    { key: "insights", name: t("insights"), href: "/insights", icon: Lightbulb },
    { key: "ml", name: t("ml"), href: "/ml", icon: Cpu },
    { key: "forecast", name: t("forecast"), href: "/forecast", icon: TrendingUp },
    { key: "anomalies", name: t("anomalies"), href: "/anomalies", icon: ShieldAlert },
    { key: "reports", name: t("reports"), href: "/reports", icon: FileText },
    { key: "tools", name: t("tools"), href: "/tools", icon: Wrench },
    { key: "admin", name: t("admin"), href: "/admin", icon: ShieldCheck },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-64 transform ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        } md:relative md:translate-x-0 transition-transform duration-300 border-r border-slate-800/60 bg-slate-950/95 md:bg-slate-950/80 backdrop-blur-xl flex flex-col h-screen shadow-2xl`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl gradient-bg flex items-center justify-center shadow-lg shadow-indigo-500/30 ring-1 ring-white/20">
              <BrainCircuit className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-extrabold text-base tracking-tight gradient-text">InsightAI</h1>
              <p className="text-[10px] text-indigo-400/80 font-bold uppercase tracking-widest">Enterprise BI</p>
            </div>
          </div>
          {/* Mobile Close Button */}
          <button 
            onClick={() => setIsMobileMenuOpen(false)}
            className="md:hidden text-slate-400 hover:text-white p-1 rounded-lg bg-slate-900/50 border border-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className={`group relative flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-semibold transition-all duration-200 ${
                isActive
                  ? "bg-gradient-to-r from-indigo-600/20 to-purple-600/10 border border-indigo-500/40 text-white shadow-md shadow-indigo-500/10"
                  : "text-slate-400 hover:text-slate-200 hover:bg-slate-900/60"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-1.5 rounded-xl transition ${isActive ? "bg-indigo-500/20 text-indigo-400" : "text-slate-500 group-hover:text-slate-300"}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span>{item.name}</span>
              </div>
              {isActive && (
                <div className="w-1.5 h-4 bg-indigo-500 rounded-full shadow-sm shadow-indigo-500/80" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer Info Badge */}
      <div className="p-4 border-t border-slate-800/60">
        <div className="glass-card p-3.5 rounded-2xl border border-indigo-500/20 space-y-1.5 glow-subtle">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-white flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Engine Online
            </span>
            <span className="bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold border border-indigo-500/30">
              v2.4 Pro
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-normal">
            Convex Cloud DB & Gemini 1.5 Flash Active
          </p>
        </div>
      </div>
    </aside>
    </>
  );
}
