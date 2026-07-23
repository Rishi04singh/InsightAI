"use client";

import React, { useState } from "react";
import { useApp } from "@/lib/context";
import { chatWithData } from "@/lib/api";
import { MessageSquare, Mic, Send, Sparkles, Code, Terminal, Bot, User } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

interface Message {
  sender: "user" | "ai";
  text: string;
  code?: string;
  chart?: any;
}

function FormattedText({ text }: { text: string }) {
  if (!text) return null;

  const lines = text.split("\n");

  return (
    <div className="space-y-2 text-xs leading-relaxed">
      {lines.map((line, lIdx) => {
        const trimmed = line.trim();
        if (!trimmed) return <div key={lIdx} className="h-1" />;

        const isBullet = trimmed.startsWith("•") || trimmed.startsWith("- ");
        const content = isBullet ? trimmed.replace(/^[•\-]\s*/, "") : line;

        // Parse **bold text**
        const parts = content.split(/(\*\*.*?\*\*)/g);

        const renderedContent = parts.map((part, pIdx) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            const inner = part.slice(2, -2);
            return (
              <span
                key={pIdx}
                className="font-semibold text-indigo-200 bg-indigo-500/15 px-1.5 py-0.5 rounded border border-indigo-500/25 inline-block mx-0.5"
              >
                {inner}
              </span>
            );
          }
          return part;
        });

        if (isBullet) {
          return (
            <div key={lIdx} className="flex items-start gap-2 pl-1 py-0.5">
              <span className="text-indigo-400 font-bold text-sm leading-none">•</span>
              <div className="flex-1">{renderedContent}</div>
            </div>
          );
        }

        return <p key={lIdx}>{renderedContent}</p>;
      })}
    </div>
  );
}

export default function ChatPage() {
  const { activeDataset, apiKey } = useApp();
  const [showCode, setShowCode] = useState<Record<number, boolean>>({});

  const toggleCode = (idx: number) => {
    setShowCode((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const [messages, setMessages] = useState<Message[]>([
    {
      sender: "ai",
      text: "Hello! I am your InsightAI Data Agent. Ask me anything in plain English about your active dataset (e.g. 'Which state has maximum sales?', 'Show top customers'). You can also use the microphone for voice questions!",
    },
  ]);
  const [inputQuery, setInputQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const handleSend = async (queryText?: string) => {
    const q = queryText || inputQuery;
    if (!q.trim() || !activeDataset) return;

    const userMsg: Message = { sender: "user", text: q };
    setMessages((prev) => [...prev, userMsg]);
    setInputQuery("");
    setLoading(true);

    try {
      const res = await chatWithData({
        dataset_id: activeDataset.dataset_id,
        query: q,
        api_key: apiKey,
      });

      const aiMsg: Message = {
        sender: "ai",
        text: res.answer,
        code: res.python_code,
        chart: res.chart,
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        { sender: "ai", text: "Sorry, I encountered an error parsing that question: " + err.message },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const startVoiceInput = () => {
    if (!("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      alert("Speech recognition is not supported in this browser.");
      return;
    }
    try {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = "en-US";
      recognition.start();
      setIsListening(true);

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputQuery(transcript);
        setIsListening(false);
        handleSend(transcript);
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);
    } catch (e) {
      setIsListening(false);
    }
  };

  if (!activeDataset) {
    return (
      <div className="glass-card p-12 rounded-3xl text-center max-w-md mx-auto space-y-4 my-12">
        <MessageSquare className="w-12 h-12 text-pink-400 mx-auto" />
        <h2 className="text-xl font-bold text-white">No Dataset Active</h2>
        <p className="text-xs text-slate-400">Please upload a dataset first to start natural language chat.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto flex flex-col h-[calc(100vh-8rem)]">
      <div>
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-pink-400" />
          Chat With Your Data & Voice Agent
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Powered by Gemini API & Pandas execution engine. Ask natural language questions or speak via microphone.
        </p>
      </div>

      {/* Suggested Quick Questions */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => handleSend("Which region generated maximum sales?")}
          className="bg-slate-900 border border-slate-800 hover:border-indigo-500 text-slate-300 text-xs px-3 py-1.5 rounded-full transition"
        >
          💡 Which region generated maximum sales?
        </button>
        <button
          onClick={() => handleSend("Show top 5 customers by revenue")}
          className="bg-slate-900 border border-slate-800 hover:border-indigo-500 text-slate-300 text-xs px-3 py-1.5 rounded-full transition"
        >
          💡 Show top customers
        </button>
        <button
          onClick={() => handleSend("Which product category generated highest revenue?")}
          className="bg-slate-900 border border-slate-800 hover:border-indigo-500 text-slate-300 text-xs px-3 py-1.5 rounded-full transition"
        >
          💡 Which product category generated highest revenue?
        </button>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 glass-card p-6 rounded-3xl border border-slate-800 overflow-y-auto space-y-4">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-3 ${msg.sender === "user" ? "flex-row-reverse" : ""}`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs shrink-0 ${
                msg.sender === "user" ? "bg-indigo-600 text-white" : "gradient-bg text-white shadow-md"
              }`}
            >
              {msg.sender === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div
              className={`max-w-2xl p-4 rounded-2xl text-xs leading-relaxed space-y-3 ${
                msg.sender === "user"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-900 border border-slate-800 text-slate-200"
              }`}
            >
              <FormattedText text={msg.text} />

              {msg.code && (
                <div className="pt-1">
                  <button
                    onClick={() => toggleCode(idx)}
                    className="flex items-center gap-1.5 text-[11px] text-slate-400 hover:text-indigo-300 bg-slate-950/80 px-2.5 py-1 rounded-lg border border-slate-800 transition"
                  >
                    <Code className="w-3 h-3 text-indigo-400" />
                    {showCode[idx] ? "Hide Python Code" : "View Python Code"}
                  </button>

                  {showCode[idx] && (
                    <div className="mt-2 bg-slate-950 p-3 rounded-xl border border-slate-800 font-mono text-[11px] text-emerald-400 space-y-1">
                      <div className="flex items-center gap-1.5 text-slate-500 text-[10px] uppercase font-bold">
                        <Code className="w-3 h-3" /> Executed Pandas Expression
                      </div>
                      <div>{msg.code}</div>
                    </div>
                  )}
                </div>
              )}

              {msg.chart && msg.chart.data && (
                <div className="h-48 w-full bg-slate-950 p-2 rounded-xl border border-slate-800 pt-3">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={msg.chart.data.slice(0, 8)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey={msg.chart.x_key} stroke="#64748b" fontSize={10} />
                      <YAxis stroke="#64748b" fontSize={10} />
                      <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "6px" }} />
                      <Bar dataKey={msg.chart.y_key} fill="#6366f1" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-indigo-400 animate-pulse">
            <Sparkles className="w-4 h-4" /> Analyzing dataset & generating answer...
          </div>
        )}
      </div>

      {/* Input Form Bar */}
      <div className="flex items-center gap-2">
        <button
          onClick={startVoiceInput}
          className={`p-3 rounded-xl border transition ${
            isListening
              ? "bg-pink-600 text-white border-pink-500 animate-bounce"
              : "bg-slate-900 border-slate-800 text-slate-400 hover:text-white"
          }`}
          title="Voice Question (Speech-to-Text)"
        >
          <Mic className="w-4 h-4" />
        </button>

        <input
          type="text"
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Ask a question about your dataset..."
          className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-indigo-500"
        />

        <button
          onClick={() => handleSend()}
          disabled={loading || !inputQuery.trim()}
          className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-indigo-600/30"
        >
          <span>Send</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
