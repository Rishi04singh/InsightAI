"use client";

import React, { useState } from "react";
import { useApp } from "@/lib/context";
import { Key, Globe, Database, Sparkles, User, FileSpreadsheet, CheckCircle2, LogIn, Moon, Sun, MoonStar, Menu } from "lucide-react";
import { SignInButton, UserButton, useUser } from "@clerk/nextjs";

export function Navbar() {
  const { activeDataset, language, setLanguage, t, setShowUserModal, theme, setTheme, isMobileMenuOpen, setIsMobileMenuOpen } = useApp();
  const { isSignedIn, user: clerkUser } = useUser();

  return (
    <header className="h-16 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md sticky top-0 z-40 px-6 flex items-center justify-between">
      {/* Left side: Menu toggle + Dataset Status */}
      <div className="flex items-center gap-3">
        {/* Mobile Menu Toggle */}
        <button 
          onClick={() => setIsMobileMenuOpen(true)}
          className="md:hidden p-1.5 -ml-1.5 text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-lg transition"
        >
          <Menu className="w-5 h-5" />
        </button>

        {activeDataset ? (
          <div className="flex items-center gap-2.5 bg-indigo-950/50 border border-indigo-800/60 px-3.5 py-1.5 rounded-full text-xs text-indigo-300 shadow-sm max-w-[150px] sm:max-w-none">
            <FileSpreadsheet className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
            <span className="font-semibold text-white truncate">{activeDataset.filename}</span>
            <span className="hidden sm:inline text-slate-600">•</span>
            <span className="hidden sm:inline whitespace-nowrap">{activeDataset.audit.total_rows.toLocaleString()} {t("totalRows").toLowerCase()}</span>
            <span className="hidden md:inline text-slate-600">•</span>
            <span className="hidden md:inline whitespace-nowrap bg-indigo-500/20 text-indigo-200 px-2 py-0.5 rounded font-mono text-[11px] font-semibold border border-indigo-500/30">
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
        {/* Theme Selector */}
        <div className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 px-3 py-1.5 rounded-xl text-xs shadow-sm hover:border-slate-700 transition">
          {theme === "light" ? (
            <Sun className="w-3.5 h-3.5 text-amber-400" />
          ) : theme === "midnight" ? (
            <MoonStar className="w-3.5 h-3.5 text-sky-400" />
          ) : (
            <Moon className="w-3.5 h-3.5 text-indigo-400" />
          )}
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            className="bg-transparent text-slate-200 focus:outline-none cursor-pointer font-medium"
          >
            <option value="dark" className="bg-slate-900 text-white">Dark</option>
            <option value="light" className="bg-slate-900 text-white">Light</option>
            <option value="midnight" className="bg-slate-900 text-white">Midnight</option>
          </select>
        </div>

        {/* Multilingual Selector */}
        <div className="hidden sm:flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 px-3 py-1.5 rounded-xl text-xs shadow-sm hover:border-slate-700 transition">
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

    </header>
  );
}
