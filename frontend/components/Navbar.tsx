"use client";

import React, { useState } from "react";
import { useApp } from "@/lib/context";
import { Key, Globe, Database, Sparkles, User, FileSpreadsheet, CheckCircle2, LogIn } from "lucide-react";
import { SignInButton, UserButton, useUser } from "@clerk/nextjs";

export function Navbar() {
  const { activeDataset, apiKey, setApiKey, language, setLanguage, t, setShowUserModal } = useApp();
  const { isSignedIn, user: clerkUser } = useUser();
  const [showKeyModal, setShowKeyModal] = useState(false);
  const [tempKey, setTempKey] = useState(apiKey);

  const handleSaveKey = () => {
    setApiKey(tempKey);
    setShowKeyModal(false);
  };

  return (
    <header className="h-16 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 px-6 flex items-center justify-between">
      {/* Active Dataset Status */}
      <div className="flex items-center gap-3">
        {activeDataset ? (
          <div className="flex items-center gap-2.5 bg-indigo-950/50 border border-indigo-800/60 px-3.5 py-1.5 rounded-full text-xs text-indigo-300 shadow-sm">
            <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-400" />
            <span className="font-semibold text-white">{activeDataset.filename}</span>
            <span className="text-slate-600">•</span>
            <span>{activeDataset.audit.total_rows.toLocaleString()} {t("totalRows").toLowerCase()}</span>
            <span className="text-slate-600">•</span>
            <span className="bg-indigo-500/20 text-indigo-200 px-2 py-0.5 rounded font-mono text-[11px] font-semibold border border-indigo-500/30">
              Score: {activeDataset.audit.quality_score}%
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3.5 py-1.5 rounded-full text-xs text-slate-400">
            <Database className="w-3.5 h-3.5 text-slate-500" />
            <span>No dataset active. Select a sample or upload a file.</span>
          </div>
        )}
      </div>

      {/* Action Controls */}
      <div className="flex items-center gap-3">
        {/* Multilingual Selector */}
        <div className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 px-3 py-1.5 rounded-xl text-xs shadow-sm hover:border-slate-700 transition">
          <Globe className="w-3.5 h-3.5 text-indigo-400" />
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-transparent text-slate-200 focus:outline-none cursor-pointer font-medium"
          >
            <option value="English" className="bg-slate-900 text-white">English (US)</option>
            <option value="Spanish" className="bg-slate-900 text-white">Español (Spanish)</option>
            <option value="French" className="bg-slate-900 text-white">Français (French)</option>
            <option value="German" className="bg-slate-900 text-white">Deutsch (German)</option>
            <option value="Hindi" className="bg-slate-900 text-white">हिन्दी (Hindi)</option>
            <option value="Chinese" className="bg-slate-900 text-white">中文 (Chinese)</option>
          </select>
        </div>

        {/* Gemini API Key Button */}
        <button
          onClick={() => setShowKeyModal(true)}
          className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl border font-medium transition ${
            apiKey
              ? "bg-emerald-950/50 border-emerald-800/60 text-emerald-300 hover:bg-emerald-900/60 shadow-sm shadow-emerald-900/20"
              : "bg-amber-950/50 border-amber-800/60 text-amber-300 hover:bg-amber-900/60 shadow-sm shadow-amber-900/20"
          }`}
        >
          <Key className="w-3.5 h-3.5" />
          <span>{apiKey ? t("keySet") : t("configureKey")}</span>
        </button>

        {/* Clerk Auth Integration */}
        <div className="flex items-center gap-2">
          {isSignedIn ? (
            <div className="flex items-center gap-2 border border-indigo-500/30 bg-slate-900/90 pl-3.5 pr-1.5 py-1 rounded-full text-xs shadow-md">
              <UserButton
                showName
                appearance={{
                  elements: {
                    userButtonOuterIdentifier: "font-bold text-xs transition text-white !text-white",
                    userButtonBox: "flex-row-reverse gap-2 text-white"
                  }
                }}
              />
            </div>
          ) : (
            <SignInButton mode="modal">
              <button className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition cursor-pointer">
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In / Sign Up</span>
              </button>
            </SignInButton>
          )}

          {/* Database Account Settings Icon */}
          <button
            onClick={() => setShowUserModal(true)}
            className="w-8 h-8 rounded-full bg-slate-900 border border-slate-800 hover:border-slate-700 flex items-center justify-center text-slate-300 hover:text-white transition cursor-pointer"
            title="Database Account Settings"
          >
            <User className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* API Key Modal */}
      {showKeyModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <h3 className="text-lg font-bold text-white">Google Gemini API Key</h3>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Provide your Gemini API Key to unlock live LLM dataset querying, business storytelling, and SQL generation.
            </p>
            <input
              type="password"
              value={tempKey}
              onChange={(e) => setTempKey(e.target.value)}
              placeholder="AIzaSy..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setShowKeyModal(false)}
                className="px-4 py-2 rounded-xl text-xs text-slate-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveKey}
                className="px-4 py-2 rounded-xl text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-medium flex items-center gap-1.5 shadow-md shadow-indigo-600/30"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Save Key
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
