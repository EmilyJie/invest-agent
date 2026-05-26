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
            <div className="min-h-screen flex items-center justify-center bg-stone-50">
                <div className="text-center">
                    <div className="w-12 h-12 border-2 border-stone-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-sm text-stone-500">載入中...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        return null;
    }

    const suggestions = [
        { icon: TrendingUp, text: "我的股票現在賺多少？" },
        { icon: DollarSign, text: "分析我的投資組合表現" },
        { icon: BarChart3, text: "今日市場趨勢如何？" },
    ];

    return (
        <div className="flex flex-col h-screen bg-stone-50">
            {/* Header */}
            <header className="bg-white border-b border-stone-200">
                <div className="max-w-7xl mx-auto px-6 py-3.5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="bg-indigo-600 p-2 rounded-lg">
                                <Bot className="w-4 h-4 text-white" />
                            </div>
                            <div>
                                <h1 className="text-sm font-semibold text-stone-900 tracking-tight">
                                    Investment Agent
                                </h1>
                                <p className="text-xs text-stone-500">AI-powered portfolio assistant</p>
                            </div>
                        </div>

                        {/* Navigation buttons */}
                        <div className="flex items-center gap-2">
                            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full">
                                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div>
                                <span className="text-xs font-medium text-stone-600">線上服務中</span>
                            </div>

                            <button
                                onClick={() => router.push("/portfolio")}
                                className="flex items-center gap-2 px-3.5 py-2 bg-white border border-stone-200 hover:bg-stone-50 hover:border-stone-300 rounded-lg transition-colors cursor-pointer"
                                title="管理投資組合"
                            >
                                <Briefcase className="w-4 h-4 text-stone-500" />
                                <span className="text-sm text-stone-700 hidden sm:inline">投資組合</span>
                            </button>

                            <button
                                onClick={async () => {
                                    await logout();
                                    router.push("/login");
                                }}
                                className="flex items-center gap-2 px-3.5 py-2 bg-white border border-stone-200 hover:bg-stone-50 hover:border-stone-300 rounded-lg transition-colors cursor-pointer"
                                title="登出"
                            >
                                <LogOut className="w-4 h-4 text-stone-500" />
                                <span className="text-sm text-stone-700 hidden sm:inline">登出</span>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-6">
                <div className="max-w-3xl mx-auto space-y-5">
                    {messages.length === 0 && (
                        <div className="mt-20 space-y-10">
                            <div className="text-center space-y-3">
                                <div className="inline-flex items-center justify-center w-14 h-14 bg-indigo-600 rounded-2xl mb-2">
                                    <Sparkles className="w-7 h-7 text-white" />
                                </div>
                                <h2 className="text-2xl font-semibold text-stone-900 tracking-tight">
                                    你好！我是你的專屬投資助理
                                </h2>
                                <p className="text-stone-500 text-sm max-w-md mx-auto">
                                    我可以幫你分析投資組合、追蹤市場動態，並提供即時的投資建議
                                </p>
                            </div>

                            {/* Suggestion Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 max-w-2xl mx-auto">
                                {suggestions.map((suggestion, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setInput(suggestion.text)}
                                        className="group p-4 bg-white hover:bg-stone-50 border border-stone-200 hover:border-stone-300 rounded-xl transition-colors text-left cursor-pointer"
                                    >
                                        <suggestion.icon className="w-4 h-4 text-stone-500 group-hover:text-indigo-600 mb-2.5 transition-colors" />
                                        <p className="text-sm text-stone-700 leading-snug">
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
                                "flex w-full animate-in fade-in-50 slide-in-from-bottom-2 duration-300",
                                m.role === "user" ? "justify-end" : "justify-start"
                            )}
                            style={{ animationDelay: `${idx * 0.05}s` }}
                        >
                            <div
                                className={clsx(
                                    "group max-w-[85%] rounded-2xl px-4 py-3",
                                    m.role === "user"
                                        ? "bg-indigo-600 text-white rounded-br-sm"
                                        : "bg-white text-stone-800 border border-stone-200 rounded-bl-sm"
                                )}
                            >
                                <div
                                    className={clsx(
                                        "flex items-center gap-1.5 mb-1.5",
                                        m.role === "user" ? "text-indigo-100" : "text-stone-500"
                                    )}
                                >
                                    {m.role === "user" ? (
                                        <User size={12} />
                                    ) : (
                                        <Bot size={12} className="text-indigo-600" />
                                    )}
                                    <span className="text-xs font-medium">
                                        {m.role === "user" ? "你" : "投資助理"}
                                    </span>
                                </div>
                                <div className="whitespace-pre-wrap leading-relaxed text-[14px]">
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
                        <div className="flex justify-start animate-in fade-in-50 slide-in-from-bottom-2">
                            <div className="bg-white border border-stone-200 text-stone-600 rounded-2xl rounded-bl-sm px-4 py-3">
                                <div className="flex items-center gap-2.5">
                                    <div className="flex gap-1">
                                        <div
                                            className="w-1.5 h-1.5 bg-stone-400 rounded-full animate-bounce"
                                            style={{ animationDelay: "0s" }}
                                        ></div>
                                        <div
                                            className="w-1.5 h-1.5 bg-stone-400 rounded-full animate-bounce"
                                            style={{ animationDelay: "0.2s" }}
                                        ></div>
                                        <div
                                            className="w-1.5 h-1.5 bg-stone-400 rounded-full animate-bounce"
                                            style={{ animationDelay: "0.4s" }}
                                        ></div>
                                    </div>
                                    <span className="text-xs text-stone-500">正在分析市場數據...</span>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Input Area */}
            <div className="bg-white border-t border-stone-200">
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (input.trim() && status === "ready") {
                            sendMessage({ text: input });
                            setInput("");
                        }
                    }}
                    className="max-w-3xl mx-auto px-6 py-4"
                >
                    <div className="relative flex items-center">
                        <input
                            className="w-full bg-white text-stone-900 border border-stone-300 focus:border-indigo-600 rounded-xl px-4 py-3 pr-12 focus:ring-2 focus:ring-indigo-600/15 focus:outline-none placeholder:text-stone-400 transition-all"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="詢問任何關於你的投資組合..."
                            disabled={status !== "ready"}
                        />
                        <button
                            type="submit"
                            disabled={status !== "ready" || !input.trim()}
                            className={clsx(
                                "absolute right-1.5 p-2 rounded-lg transition-colors cursor-pointer",
                                input.trim() && status === "ready"
                                    ? "bg-indigo-600 hover:bg-indigo-700 text-white"
                                    : "bg-stone-100 text-stone-400 cursor-not-allowed"
                            )}
                        >
                            <Send size={16} />
                        </button>
                    </div>
                    <p className="text-xs text-stone-400 text-center mt-2.5">AI 助理可能會出錯，請自行驗證重要資訊</p>
                </form>
            </div>
        </div>
    );
}
