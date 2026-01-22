"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { Send, Bot, User, TrendingUp, DollarSign, BarChart3, Sparkles, Briefcase, LogOut } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { useAuth } from "./contexts/AuthContext";
import { useRouter } from "next/navigation";
import { logout } from "@/lib/firebase";

export default function Chat() {
    const { user, loading, idToken } = useAuth();
    const router = useRouter();
    const [input, setInput] = useState("");
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!loading && !user) {
            router.push("/login");
        }
    }, [user, loading, router]);

    const { messages, sendMessage, status } = useChat({
        transport: new DefaultChatTransport({
            api: "/api/chat",
            headers: async () => ({
                Authorization: `Bearer ${idToken}`,
            }),
        }),
    });

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-lg text-slate-600">載入中...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    const suggestions = [
        { icon: TrendingUp, text: "我的股票現在賺多少？", color: "text-emerald-600" },
        { icon: DollarSign, text: "分析我的投資組合表現", color: "text-blue-600" },
        { icon: BarChart3, text: "今日市場趨勢如何？", color: "text-purple-600" },
    ];

    return (
        <div className="flex flex-col h-screen bg-linear-to-br from-slate-50 via-blue-50/30 to-indigo-50/40">
            {/* Header with glass effect */}
            <header className="backdrop-blur-xl bg-white/70 border-b border-white/20 shadow-lg shadow-blue-500/5">
                <div className="max-w-7xl mx-auto px-6 py-5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <div className="absolute inset-0 bg-linear-to-br from-blue-600 to-indigo-600 rounded-2xl blur opacity-50"></div>
                                <div className="relative bg-linear-to-br from-blue-600 to-indigo-600 p-2.5 rounded-2xl">
                                    <Bot className="w-6 h-6 text-white" />
                                </div>
                            </div>
                            <div>
                                <h1 className="text-xl font-bold bg-linear-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
                                    Investment Agent
                                </h1>
                                <p className="text-xs text-slate-500 font-medium">AI-powered portfolio assistant</p>
                            </div>
                        </div>

                        {/* Navigation buttons */}
                        <div className="flex items-center gap-3">
                            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-linear-to-r from-emerald-50 to-teal-50 border border-emerald-200/50 rounded-full">
                                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                                <span className="text-xs font-semibold text-emerald-700">線上服務中</span>
                            </div>

                            <button
                                onClick={() => router.push("/portfolio")}
                                className="flex items-center gap-2 px-4 py-2 bg-white/70 backdrop-blur-sm border border-slate-200/50 hover:border-blue-300/50 rounded-xl hover:bg-white transition-all shadow-sm hover:shadow-md cursor-pointer"
                                title="管理投資組合"
                            >
                                <Briefcase className="w-4 h-4 text-blue-600" />
                                <span className="text-sm font-medium text-slate-700 hidden sm:inline">投資組合</span>
                            </button>

                            <button
                                onClick={async () => {
                                    await logout();
                                    router.push("/login");
                                }}
                                className="flex items-center gap-2 px-4 py-2 bg-white/70 backdrop-blur-sm border border-slate-200/50 hover:border-red-300/50 rounded-xl hover:bg-white transition-all shadow-sm hover:shadow-md cursor-pointer"
                                title="登出"
                            >
                                <LogOut className="w-4 h-4 text-red-600" />
                                <span className="text-sm font-medium text-red-600 hidden sm:inline">登出</span>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-4xl mx-auto space-y-6">
                    {messages.length === 0 && (
                        <div className="mt-16 space-y-8">
                            <div className="text-center space-y-4">
                                <div className="inline-flex items-center justify-center w-20 h-20 bg-linear-to-br from-blue-500 to-indigo-600 rounded-3xl shadow-xl shadow-blue-500/20 mb-4">
                                    <Sparkles className="w-10 h-10 text-white" />
                                </div>
                                <h2 className="text-3xl font-bold bg-linear-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
                                    你好！我是你的專屬投資助理
                                </h2>
                                <p className="text-slate-600 text-lg max-w-lg mx-auto">
                                    我可以幫你分析投資組合、追蹤市場動態，並提供即時的投資建議
                                </p>
                            </div>

                            {/* Suggestion Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
                                {suggestions.map((suggestion, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setInput(suggestion.text)}
                                        className="group p-5 bg-white/70 backdrop-blur-sm hover:bg-white border border-slate-200/50 hover:border-blue-300/50 rounded-2xl shadow-sm hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300 text-left cursor-pointer"
                                    >
                                        <suggestion.icon
                                            className={`w-6 h-6 ${suggestion.color} mb-3 group-hover:scale-110 transition-transform`}
                                        />
                                        <p className="text-sm font-medium text-slate-700 group-hover:text-slate-900">
                                            {suggestion.text}
                                        </p>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {messages.map((m, idx) => (
                        <div
                            key={m.id}
                            className={clsx(
                                "flex w-full animate-in fade-in-50 slide-in-from-bottom-3 duration-500",
                                m.role === "user" ? "justify-end" : "justify-start"
                            )}
                            style={{ animationDelay: `${idx * 0.1}s` }}
                        >
                            <div
                                className={clsx(
                                    "group max-w-[85%] rounded-3xl px-5 py-4 transition-all duration-300",
                                    m.role === "user"
                                        ? "bg-linear-to-br from-blue-600 to-indigo-600 text-white rounded-br-md shadow-lg shadow-blue-500/25"
                                        : "bg-white/80 backdrop-blur-sm text-slate-800 border border-slate-200/50 rounded-bl-md shadow-lg hover:shadow-xl transition-shadow"
                                )}
                            >
                                <div
                                    className={clsx(
                                        "flex items-center gap-2 mb-2",
                                        m.role === "user" ? "text-blue-100" : "text-slate-500"
                                    )}
                                >
                                    <div
                                        className={clsx(
                                            "p-1 rounded-lg",
                                            m.role === "user"
                                                ? "bg-white/20"
                                                : "bg-linear-to-br from-blue-50 to-indigo-50"
                                        )}
                                    >
                                        {m.role === "user" ? (
                                            <User size={14} className="text-white" />
                                        ) : (
                                            <Bot size={14} className="text-blue-600" />
                                        )}
                                    </div>
                                    <span className="text-xs font-semibold">
                                        {m.role === "user" ? "你" : "投資助理"}
                                    </span>
                                </div>
                                <div className="whitespace-pre-wrap leading-relaxed text-[15px]">
                                    {m.parts.map((part, index) => {
                                        if (part.type === "text") {
                                            return <span key={index}>{part.text}</span>;
                                        }
                                        return null;
                                    })}
                                </div>
                            </div>
                        </div>
                    ))}
                    {(status === "submitted" || status === "streaming") && (
                        <div className="flex justify-start animate-in fade-in-50 slide-in-from-bottom-3">
                            <div className="bg-white/80 backdrop-blur-sm border border-slate-200/50 text-slate-600 rounded-3xl rounded-bl-md px-5 py-4 shadow-lg">
                                <div className="flex items-center gap-3">
                                    <div className="flex gap-1">
                                        <div
                                            className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                                            style={{ animationDelay: "0s" }}
                                        ></div>
                                        <div
                                            className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                                            style={{ animationDelay: "0.2s" }}
                                        ></div>
                                        <div
                                            className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                                            style={{ animationDelay: "0.4s" }}
                                        ></div>
                                    </div>
                                    <span className="text-sm font-medium">正在分析市場數據...</span>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Input Area with glass effect */}
            <div className="backdrop-blur-xl bg-white/70 border-t border-white/20 shadow-2xl shadow-slate-900/5">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (input.trim() && status === "ready") {
                            sendMessage({ text: input });
                            setInput("");
                        }
                    }}
                    className="max-w-4xl mx-auto p-6"
                >
                    <div className="relative flex items-center">
                        <input
                            className="w-full bg-white text-slate-900 border-2 border-slate-200 focus:border-blue-500 rounded-3xl px-6 py-4 pr-14 focus:ring-4 focus:ring-blue-500/10 focus:outline-none shadow-lg placeholder:text-slate-400 transition-all duration-200"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="詢問任何關於你的投資組合..."
                            disabled={status !== "ready"}
                        />
                        <button
                            type="submit"
                            disabled={status !== "ready" || !input.trim()}
                            className={clsx(
                                "absolute right-2 p-3 rounded-full transition-all duration-300 shadow-lg cursor-pointer",
                                input.trim() && status === "ready"
                                    ? "bg-linear-to-br from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white hover:scale-105 shadow-blue-500/30"
                                    : "bg-slate-100 text-slate-400 cursor-not-allowed"
                            )}
                        >
                            <Send size={20} />
                        </button>
                    </div>
                    <p className="text-xs text-slate-500 text-center mt-3">AI 助理可能會出錯，請自行驗證重要資訊</p>
                </form>
            </div>
        </div>
    );
}
