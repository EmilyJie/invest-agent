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

    return (
        <div className="min-h-screen bg-linear-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 p-6">
            <div className="max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <h1 className="text-3xl font-bold bg-linear-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
                        我的投資組合
                    </h1>
                    <div className="flex gap-3">
                        <button
                            onClick={() => router.push("/")}
                            className="flex items-center gap-2 px-4 py-2 bg-white/70 backdrop-blur-sm border border-slate-200/50 rounded-xl hover:bg-white transition-all shadow-sm cursor-pointer"
                        >
                            <Home className="w-4 h-4" />
                            回到聊天
                        </button>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-2 px-4 py-2 bg-white/70 backdrop-blur-sm border border-slate-200/50 rounded-xl hover:bg-white transition-all shadow-sm text-red-600 hover:text-red-700 cursor-pointer"
                        >
                            <LogOut className="w-4 h-4" />
                            登出
                        </button>
                    </div>
                </div>

                <div className="bg-white/70 backdrop-blur-sm p-4 rounded-2xl shadow-sm border border-slate-200/50 mb-6">
                    <p className="text-sm text-slate-600">
                        登入帳號: <span className="font-semibold text-slate-900">{user.email}</span>
                    </p>
                </div>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-sm">
                        {error}
                    </div>
                )}

                <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-slate-200/50 mb-6">
                    <h2 className="text-xl font-semibold mb-4 text-slate-800">新增持股</h2>
                    <form onSubmit={addStock} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input
                            type="text"
                            value={newTicker}
                            onChange={(e) => setNewTicker(e.target.value)}
                            placeholder="股票代碼 (e.g. GOOGL)"
                            className="px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                            required
                            disabled={isLoading}
                        />
                        <input
                            type="number"
                            step="0.01"
                            value={newCost}
                            onChange={(e) => setNewCost(e.target.value)}
                            placeholder="平均成本"
                            className="px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                            required
                            disabled={isLoading}
                        />
                        <input
                            type="number"
                            step="0.01"
                            value={newQuantity}
                            onChange={(e) => setNewQuantity(e.target.value)}
                            placeholder="持有數量"
                            className="px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                            required
                            disabled={isLoading}
                        />
                        <select
                            value={newCurrency}
                            onChange={(e) => setNewCurrency(e.target.value)}
                            className="px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all bg-white"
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
                            className="md:col-span-2 bg-linear-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                        >
                            {isLoading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    處理中...
                                </>
                            ) : (
                                <>
                                    <Plus className="w-5 h-5" />
                                    新增持股
                                </>
                            )}
                        </button>
                    </form>
                </div>

                <div className="bg-white/80 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-slate-200/50">
                    <h2 className="text-xl font-semibold mb-4 text-slate-800 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-blue-600" />
                        持股列表
                    </h2>
                    {portfolio.length === 0 ? (
                        <div className="text-center py-12">
                            <TrendingUp className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                            <p className="text-slate-500 text-lg">尚無持股資料</p>
                            <p className="text-slate-400 text-sm mt-2">使用上方表單添加您的第一支股票</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {portfolio.map((item) => (
                                <div
                                    key={item.ticker}
                                    className="flex items-center justify-between p-4 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors group"
                                >
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-1">
                                            <span className="font-bold text-lg text-slate-900">{item.ticker}</span>
                                            <span className="text-xs px-2 py-1 bg-slate-200 text-slate-700 rounded-full">
                                                {item.currency || "USD"}
                                            </span>
                                        </div>
                                        <div className="flex gap-4 text-sm text-slate-600">
                                            <span>
                                                成本:{" "}
                                                <span className="font-semibold text-slate-900">
                                                    {item.currency || "USD"} ${item.avg_cost.toFixed(2)}
                                                </span>
                                            </span>
                                            <span>
                                                數量:{" "}
                                                <span className="font-semibold text-slate-900">
                                                    {item.quantity?.toFixed(2) || "0"} 股
                                                </span>
                                            </span>
                                            {item.quantity && item.avg_cost && (
                                                <span>
                                                    總值:{" "}
                                                    <span className="font-semibold text-blue-600">
                                                        {item.currency || "USD"} $
                                                        {(item.quantity * item.avg_cost).toFixed(2)}
                                                    </span>
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => deleteStock(item.ticker)}
                                        className="text-slate-400 hover:text-red-600 p-2 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                                        title="刪除"
                                    >
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
