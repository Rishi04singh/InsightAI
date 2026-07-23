"use client";

import React, { useState } from "react";
import { useApp } from "@/lib/context";
import { convexLoginUser, convexRegisterUser } from "@/lib/api";
import { User, LogOut, Key, Shield, CheckCircle2, Sparkles, X, Mail, Lock, LogIn, Database, UserPlus, AlertCircle, Loader2 } from "lucide-react";

export function UserAuthModal() {
  const { user, loginUser, logoutUser, apiKey, setApiKey, activeDataset, showUserModal, setShowUserModal } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [keyInput, setKeyInput] = useState(apiKey);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  if (!showUserModal) return null;

  const handleClose = () => {
    setAuthError("");
    setShowUserModal(false);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    setAuthError("");

    try {
      if (isRegister) {
        const userName = name || email.split("@")[0].toUpperCase();
        const res = await convexRegisterUser(userName, email, password);
        loginUser(res.email, res.name);
      } else {
        const res = await convexLoginUser(email, password);
        loginUser(res.email, res.name);
      }
      handleClose();
    } catch (err: any) {
      setAuthError(err.message || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveApiKey = () => {
    setApiKey(keyInput);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[100] flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl relative overflow-hidden space-y-6">
        {/* Top Decorative Glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1.5 rounded-xl bg-slate-800/60 transition hover:bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>

        {user.isLoggedIn ? (
          /* Logged In View */
          <div className="space-y-5">
            {/* Profile Header */}
            <div className="flex items-center gap-3.5 border-b border-slate-800 pb-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 p-0.5 shadow-lg shadow-indigo-500/20 shrink-0">
                <div className="w-full h-full bg-slate-950 rounded-2xl flex items-center justify-center overflow-hidden">
                  <User className="w-7 h-7 text-indigo-400" />
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-white truncate">{user.name}</h3>
                  <span className="bg-indigo-500/20 text-indigo-300 text-[10px] font-semibold px-2 py-0.5 rounded-full border border-indigo-500/30 flex items-center gap-1 shrink-0">
                    <Shield className="w-3 h-3" />
                    {user.role}
                  </span>
                </div>
                <p className="text-xs text-slate-400 truncate">{user.email}</p>
              </div>
            </div>

            {/* Active Session Metrics */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-slate-950/70 border border-slate-800/80 p-3 rounded-2xl">
                <span className="text-[10px] text-slate-400 flex items-center gap-1 mb-1 font-medium uppercase tracking-wider">
                  <Database className="w-3 h-3 text-indigo-400" />
                  Active Dataset
                </span>
                <p className="text-xs font-semibold text-white truncate">
                  {activeDataset ? activeDataset.filename : "None Loaded"}
                </p>
              </div>
              <div className="bg-slate-950/70 border border-slate-800/80 p-3 rounded-2xl">
                <span className="text-[10px] text-slate-400 flex items-center gap-1 mb-1 font-medium uppercase tracking-wider">
                  <Key className="w-3 h-3 text-emerald-400" />
                  API Engine
                </span>
                <p className="text-xs font-semibold text-white truncate">
                  {apiKey ? "Gemini Key Set" : "Heuristic Mode"}
                </p>
              </div>
            </div>

            {/* API Key Configuration Section */}
            <div className="bg-slate-950/50 border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Google Gemini API Key
                </label>
                {savedSuccess && (
                  <span className="text-[10px] text-emerald-400 font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Saved
                  </span>
                )}
              </div>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder="AIzaSy..."
                  className="flex-1 bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500 font-mono"
                />
                <button
                  onClick={handleSaveApiKey}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium px-3.5 py-1.5 rounded-xl transition shadow-md shadow-indigo-600/20"
                >
                  Save
                </button>
              </div>
            </div>

            {/* Logout Action */}
            <div className="pt-1 flex justify-end">
              <button
                onClick={() => {
                  logoutUser();
                  handleClose();
                }}
                className="flex items-center gap-2 bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/50 text-rose-300 text-xs font-medium px-4 py-2 rounded-xl transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign Out Account
              </button>
            </div>
          </div>
        ) : (
          /* Real Logged Out / Login Form */
          <div className="space-y-5">
            <div className="text-center space-y-1">
              <div className="w-12 h-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center mx-auto mb-2">
                {isRegister ? (
                  <UserPlus className="w-6 h-6 text-indigo-400" />
                ) : (
                  <LogIn className="w-6 h-6 text-indigo-400" />
                )}
              </div>
              <h3 className="text-lg font-bold text-white">
                {isRegister ? "Create Convex DB Account" : "Sign In to Convex DB"}
              </h3>
              <p className="text-xs text-slate-400">
                Authenticate with Convex Cloud database to access BI analytics.
              </p>
            </div>

            {authError && (
              <div className="bg-rose-950/50 border border-rose-800/60 text-rose-300 text-xs p-3 rounded-xl flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-3.5">
              {isRegister && (
                <div className="space-y-1">
                  <label className="text-xs text-slate-300 font-medium">Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="John Doe"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs text-slate-300 font-medium">Email Address</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-300 font-medium">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs py-2.5 rounded-xl transition shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                ) : isRegister ? (
                  <>
                    <UserPlus className="w-4 h-4" />
                    Register Account
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    Sign In
                  </>
                )}
              </button>
            </form>

            <div className="text-center pt-1">
              <button
                onClick={() => {
                  setIsRegister(!isRegister);
                  setAuthError("");
                }}
                className="text-xs text-slate-400 hover:text-indigo-400 transition cursor-pointer"
              >
                {isRegister
                  ? "Already have an account? Sign in"
                  : "Don't have an account? Sign up"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
