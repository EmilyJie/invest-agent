'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { login, register } from '@/lib/firebase';
import { Mail, Lock, LogIn, UserPlus, AlertCircle } from 'lucide-react';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isRegister, setIsRegister] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isRegister) {
                await register(email, password);
            } else {
                await login(email, password);
            }
            router.push('/');
        } catch (err: unknown) {
            if (err instanceof Error) {
                // User-friendly error messages
                const errorMessage = err.message;
                if (errorMessage.includes('invalid-email')) {
                    setError('電子郵件格式不正確');
                } else if (errorMessage.includes('user-not-found') || errorMessage.includes('wrong-password')) {
                    setError('帳號或密碼錯誤');
                } else if (errorMessage.includes('email-already-in-use')) {
                    setError('此電子郵件已被註冊');
                } else if (errorMessage.includes('weak-password')) {
                    setError('密碼強度不足（至少需要 6 個字元）');
                } else {
                    setError('登入失敗，請稍後再試');
                }
            } else {
                setError('發生未知錯誤');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-50 via-blue-50/30 to-indigo-50/40 p-6">
            <div className="bg-white/80 backdrop-blur-sm p-8 rounded-3xl shadow-2xl w-full max-w-md border border-slate-200/50">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-linear-to-br from-blue-500 to-indigo-600 rounded-2xl shadow-xl shadow-blue-500/20 mb-4">
                        {isRegister ? (
                            <UserPlus className="w-8 h-8 text-white" />
                        ) : (
                            <LogIn className="w-8 h-8 text-white" />
                        )}
                    </div>
                    <h1 className="text-3xl font-bold bg-linear-to-r from-slate-900 via-blue-900 to-indigo-900 bg-clip-text text-transparent">
                        {isRegister ? '註冊帳號' : '登入帳號'}
                    </h1>
                    <p className="text-slate-600 mt-2">開始管理你的投資組合</p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            <Mail className="inline w-4 h-4 mr-2" />
                            電子郵件
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                            placeholder="your@email.com"
                            required
                            disabled={loading}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            <Lock className="inline w-4 h-4 mr-2" />
                            密碼
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 border-2 border-slate-200 rounded-xl focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all"
                            placeholder="••••••••"
                            required
                            disabled={loading}
                            minLength={6}
                        />
                        {isRegister && (
                            <p className="text-xs text-slate-500 mt-1">密碼至少需要 6 個字元</p>
                        )}
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-linear-to-r from-blue-600 to-indigo-600 text-white py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all shadow-lg hover:shadow-xl flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                處理中...
                            </>
                        ) : isRegister ? (
                            <>
                                <UserPlus className="w-5 h-5" />
                                註冊帳號
                            </>
                        ) : (
                            <>
                                <LogIn className="w-5 h-5" />
                                登入
                            </>
                        )}
                    </button>
                </form>

                {/* Toggle */}
                <div className="mt-6 text-center">
                    <button
                        onClick={() => {
                            setIsRegister(!isRegister);
                            setError('');
                        }}
                        className="text-blue-600 hover:text-blue-700 text-sm font-medium transition-colors"
                        disabled={loading}
                    >
                        {isRegister ? '已有帳號？立即登入' : '沒有帳號？立即註冊'}
                    </button>
                </div>
            </div>
        </div>
    );
}
