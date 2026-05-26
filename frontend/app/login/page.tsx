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
        <div className="min-h-screen flex items-center justify-center bg-stone-50 p-6">
            <div className="bg-white p-8 rounded-xl border border-stone-200 w-full max-w-md">
                {/* Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-12 h-12 bg-indigo-600 rounded-xl mb-4">
                        {isRegister ? (
                            <UserPlus className="w-6 h-6 text-white" />
                        ) : (
                            <LogIn className="w-6 h-6 text-white" />
                        )}
                    </div>
                    <h1 className="text-2xl font-semibold text-stone-900 tracking-tight">
                        {isRegister ? '註冊帳號' : '登入帳號'}
                    </h1>
                    <p className="text-sm text-stone-500 mt-1.5">開始管理你的投資組合</p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="flex items-center text-xs font-medium text-stone-600 mb-1.5">
                            <Mail className="w-3.5 h-3.5 mr-1.5" />
                            電子郵件
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 outline-none transition-all"
                            placeholder="your@email.com"
                            required
                            disabled={loading}
                        />
                    </div>

                    <div>
                        <label className="flex items-center text-xs font-medium text-stone-600 mb-1.5">
                            <Lock className="w-3.5 h-3.5 mr-1.5" />
                            密碼
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-3.5 py-2.5 bg-white border border-stone-300 rounded-lg text-sm text-stone-900 placeholder:text-stone-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15 outline-none transition-all"
                            placeholder="••••••••"
                            required
                            disabled={loading}
                            minLength={6}
                        />
                        {isRegister && (
                            <p className="text-xs text-stone-500 mt-1.5">密碼至少需要 6 個字元</p>
                        )}
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-3.5 py-2.5 rounded-lg text-sm flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span>{error}</span>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-indigo-600 text-white py-2.5 rounded-lg font-medium text-sm hover:bg-indigo-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                        {loading ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                處理中...
                            </>
                        ) : isRegister ? (
                            <>
                                <UserPlus className="w-4 h-4" />
                                註冊帳號
                            </>
                        ) : (
                            <>
                                <LogIn className="w-4 h-4" />
                                登入
                            </>
                        )}
                    </button>
                </form>

                {/* Toggle */}
                <div className="mt-6 pt-6 border-t border-stone-200 text-center">
                    <button
                        onClick={() => {
                            setIsRegister(!isRegister);
                            setError('');
                        }}
                        className="text-indigo-600 hover:text-indigo-700 text-sm font-medium transition-colors cursor-pointer"
                        disabled={loading}
                    >
                        {isRegister ? '已有帳號？立即登入' : '沒有帳號？立即註冊'}
                    </button>
                </div>
            </div>
        </div>
    );
}
