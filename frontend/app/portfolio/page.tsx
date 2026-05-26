"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useRouter } from "next/navigation";
import { Plus, Trash2, TrendingUp, Home, LogOut } from "lucide-react";
import { logout } from "@/lib/firebase";

interface PortfolioItem {
    ticker: string;
    avg_cost: number;
    quantity: number;
    currency: string;
}

export default function PortfolioPage() {
    const { user, loading, idToken } = useAuth();
    const router = useRouter();
    const [portfolio, setPortfolio] = useState<PortfolioItem[]>([]);
    const [newTicker, setNewTicker] = useState("");
    const [newCost, setNewCost] = useState("");
    const [newQuantity, setNewQuantity] = useState("");
    const [newCurrency, setNewCurrency] = useState("USD");
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (!loading && !user) {
            router.push("/login");
        }
    }, [user, loading, router]);

    const fetchPortfolio = useCallback(async () => {
        if (!idToken) return;
        try {
            const response = await fetch("/api/portfolio", {
                headers: {
                    Authorization: `Bearer ${idToken}`,
                },
            });
            const data = await response.json();
            setPortfolio(data.portfolio || []);
        } catch (error) {
            console.error("Failed to fetch portfolio:", error);
            setError("無法載入投資組合");
        }
    }, [idToken]);

    const addStock = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!idToken || !newTicker || !newCost || !newQuantity) return;

        setIsLoading(true);
        setError("");
        try {
            const response = await fetch("/api/portfolio", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${idToken}`,
                },
                body: JSON.stringify({
                    ticker: newTicker.toUpperCase(),
                    avg_cost: parseFloat(newCost),
                    quantity: parseFloat(newQuantity),
                    currency: newCurrency,
                }),
            });

            if (response.ok) {
                setNewTicker("");
                setNewCost("");
                setNewQuantity("");
                setNewCurrency("USD");
                fetchPortfolio();
            } else {
                setError("添加失敗，請檢查輸入");
            }
        } catch (error) {
            console.error("Failed to add stock:", error);
            setError("添加失敗，請稍後再試");
        } finally {
            setIsLoading(false);
        }
    };

    const deleteStock = async (ticker: string) => {
        if (!idToken) return;
        if (!confirm(`確定要刪除 ${ticker} 嗎？`)) return;

        try {
            const response = await fetch(`/api/portfolio?ticker=${ticker}`, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${idToken}`,
                },
            });

            if (response.ok) {
                fetchPortfolio();
            }
        } catch (error) {
            console.error("Failed to delete stock:", error);
            setError("刪除失敗");
        }
    };

    const handleLogout = async () => {
        await logout();
        router.push("/login");
    };

    useEffect(() => {
        if (user && idToken) {
            fetchPortfolio();
        }
    }, [user, idToken, fetchPortfolio]);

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

    return (
        <div className="min-h-screen bg-stone-50 p-6">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-semibold text-stone-900 tracking-tight">我的投資組合</h1>
                        <p className="text-sm text-stone-500 mt-1">{user.email}</p>
                    </div>
                    <div className="flex gap-2">
                        <button
                            onClick={() => router.push("/")}
                            className="flex items-center gap-2 px-3.5 py-2 bg-white border border-stone-200 rounded-lg hover:bg-stone-50 hover:border-stone-300 transition-colors text-sm text-stone-700 cursor-pointer"
                        >
                            <Home className="w-4 h-4" />
                            回到聊天
                        </button>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-3.5 py-2 bg-white border border-stone-200 rounded-lg hover:bg-stone-50 hover:border-stone-300 transition-colors text-sm text-stone-600 cursor-pointer"
                        >
                            <LogOut className="w-4 h-4" />
                            登出
                        </button>
                    </div>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
                        {error}
                    </div>
                )}

                <div className="bg-white p-6 rounded-xl border border-stone-200 mb-6">
                    <h2 className="text-base font-semibold mb-5 text-stone-900">新增持股</h2>
                    <form onSubmit={addStock} className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <input
                            type="text"
                            value={newTicker}
                            onChange={(e) => setNewTicker(e.target.value)}
                            placeholder="股票代碼 (e.g. GOOGL)"
                            className="px-3.5 py-2.5 bg-white border border-stone-300 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 outline-none transition-all"
                            required
                            disabled={isLoading}
                        />
                        <input
                            type="number"
                            step="0.01"
                            value={newCost}
                            onChange={(e) => setNewCost(e.target.value)}
                            placeholder="平均成本"
                            className="px-3.5 py-2.5 bg-white border border-stone-300 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 outline-none transition-all"
                            required
                            disabled={isLoading}
                        />
                        <input
                            type="number"
                            step="0.01"
                            value={newQuantity}
                            onChange={(e) => setNewQuantity(e.target.value)}
                            placeholder="持有數量"
                            className="px-3.5 py-2.5 bg-white border border-stone-300 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 outline-none transition-all"
                            required
                            disabled={isLoading}
                        />
                        <select
                            value={newCurrency}
                            onChange={(e) => setNewCurrency(e.target.value)}
                            className="px-3.5 py-2.5 bg-white border border-stone-300 rounded-lg text-sm text-stone-900 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 outline-none transition-all"
                            disabled={isLoading}
                        >
                            <option value="USD">USD - 美元</option>
                            <option value="TWD">TWD - 台幣</option>
                            <option value="EUR">EUR - 歐元</option>
                            <option value="JPY">JPY - 日圓</option>
                            <option value="GBP">GBP - 英鎊</option>
                        </select>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="md:col-span-2 bg-indigo-600 text-white px-4 py-2.5 rounded-lg font-medium text-sm hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                        >
                            {isLoading ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    處理中...
                                </>
                            ) : (
                                <>
                                    <Plus className="w-4 h-4" />
                                    新增持股
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <div className="bg-white rounded-xl border border-stone-200">
                    <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between">
                        <h2 className="text-base font-semibold text-stone-900 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-stone-500" />
                            持股列表
                        </h2>
                        <span className="text-xs text-stone-500">共 {portfolio.length} 檔</span>
                    </div>
                    {portfolio.length === 0 ? (
                        <div className="text-center py-16">
                            <TrendingUp className="w-12 h-12 text-stone-300 mx-auto mb-3" />
                            <p className="text-stone-700 text-sm font-medium">尚無持股資料</p>
                            <p className="text-stone-400 text-xs mt-1">使用上方表單添加您的第一支股票</p>
                        </div>
                    ) : (
                        <ul className="divide-y divide-stone-200">
                            {portfolio.map((item) => (
                                <li
                                    key={item.ticker}
                                    className="flex items-center justify-between px-6 py-4 hover:bg-stone-50 transition-colors group"
                                >
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1.5">
                                            <span className="font-semibold text-stone-900 tracking-tight">
                                                {item.ticker}
                                            </span>
                                            <span className="text-[10px] font-medium px-1.5 py-0.5 bg-stone-100 text-stone-600 rounded">
                                                {item.currency || "USD"}
                                            </span>
                                        </div>
                                        <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-stone-500">
                                            <span>
                                                成本{" "}
                                                <span className="font-medium text-stone-900 tabular-nums">
                                                    ${item.avg_cost.toFixed(2)}
                                                </span>
                                            </span>
                                            <span>
                                                數量{" "}
                                                <span className="font-medium text-stone-900 tabular-nums">
                                                    {item.quantity?.toFixed(2) || "0"}
                                                </span>
                                            </span>
                                            {item.quantity && item.avg_cost && (
                                                <span>
                                                    總值{" "}
                                                    <span className="font-semibold text-stone-900 tabular-nums">
                                                        ${(item.quantity * item.avg_cost).toFixed(2)}
                                                    </span>
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => deleteStock(item.ticker)}
                                        className="text-stone-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-md transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                                        title="刪除"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
}
