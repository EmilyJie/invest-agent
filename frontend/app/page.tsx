"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { Send, Bot, User } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import clsx from "clsx";

export default function Chat() {
    const { messages, sendMessage, status } = useChat({
        transport: new DefaultChatTransport({
            api: "/api/chat",
        }),
    });

    const [input, setInput] = useState("");

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };
    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    return (
        <div className="flex flex-col h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b px-6 py-4 shadow-sm">
                <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                    <Bot className="w-6 h-6 text-blue-600" />
                    Professional Investment Agent
                </h1>
            </header>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 && (
                    <div className="text-center text-gray-500 mt-20">
                        <p>你好！我是你的專屬投資助理。</p>
                        <p className="text-sm">你可以問我：「我的 GLD 現在賺多少？」</p>
                    </div>
                )}

                {messages.map((m) => (
                    <div
                        key={m.id}
                        className={clsx("flex w-full", m.role === "user" ? "justify-end" : "justify-start")}
                    >
                        <div
                            className={clsx(
                                "max-w-[80%] rounded-2xl px-4 py-3 shadow-sm",
                                m.role === "user"
                                    ? "bg-blue-600 text-white rounded-br-none"
                                    : "bg-white text-gray-800 border border-gray-100 rounded-bl-none"
                            )}
                        >
                            <div className="flex items-center gap-2 mb-1 opacity-70 text-xs">
                                {m.role === "user" ? <User size={12} /> : <Bot size={12} />}
                                <span>{m.role === "user" ? "You" : "Agent"}</span>
                            </div>
                            <div className="whitespace-pre-wrap leading-relaxed">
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
                    <div className="flex justify-start">
                        <div className="bg-gray-200 text-gray-500 rounded-2xl px-4 py-3 text-sm animate-pulse">
                            分析市場數據中...
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    if (input.trim() && status === "ready") {
                        sendMessage({ text: input });
                        setInput("");
                    }
                }}
                className="p-4 bg-white border-t"
            >
                <div className="max-w-4xl mx-auto relative flex items-center">
                    <input
                        className="w-full bg-gray-100 text-gray-900 border-0 rounded-full px-6 py-4 pr-12 focus:ring-2 focus:ring-blue-500 focus:outline-none shadow-sm"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="輸入你的問題..."
                        disabled={status !== "ready"}
                    />
                    <button
                        type="submit"
                        disabled={status !== "ready" || !input.trim()}
                        className="absolute right-2 p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 transition-colors"
                    >
                        <Send size={20} />
                    </button>
                </div>
            </form>
        </div>
    );
}
