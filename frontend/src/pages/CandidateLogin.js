import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { Shield, User, Lock, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CandidateLogin() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        if (!username || !password) return toast.error('Please enter all credentials');

        setLoading(true);
        try {
            const { data } = await authAPI.candidateLogin({ username, password });
            toast.success(`Welcome, ${data.candidateName}`);

            // Store relevant data for the session
            sessionStorage.setItem('candidateName', data.candidateName);
            sessionStorage.setItem('assessmentTitle', data.assessmentTitle);

            // Move to the mandatory system check module
            navigate(`/exam/check/${data.token}`);
        } catch (err) {
            toast.error(err.response?.data?.message || 'Invalid credentials');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-white flex overflow-hidden" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            {/* Left side: Branding & Info */}
            <div className="hidden lg:flex lg:w-1/2 bg-[#172554] relative flex-col justify-between p-16">
                <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.2) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.2) 1px,transparent 1px)', backgroundSize: '40px 40px' }} />

                <div className="relative z-10 flex items-center gap-4 text-white">
                    <div className="w-12 h-12 bg-blue-500/20 rounded-2xl border border-white/10 flex items-center justify-center backdrop-blur-xl">
                        <Shield className="text-blue-400" size={24} />
                    </div>
                    <span className="font-black text-xl uppercase tracking-widest">SecureProctor™</span>
                </div>

                <div className="relative z-10 space-y-8">
                    <h2 className="text-6xl font-black text-white leading-tight tracking-tighter">
                        Integrity in<br />
                        <span className="text-blue-500">Every Session.</span>
                    </h2>
                    <p className="text-blue-200 text-lg max-w-md font-medium leading-relaxed">
                        Access your AI-monitored assessment through our secure gateway. Our platform ensures a fair testing environment using advanced behavioral analysis and environment monitoring.
                    </p>
                    <div className="flex gap-4 pt-4">
                        <div className="bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-2xl space-y-2">
                            <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center">
                                <Shield className="text-green-400" size={16} />
                            </div>
                            <p className="text-white text-xs font-black uppercase tracking-widest">End-to-End Encryption</p>
                        </div>
                        <div className="bg-white/5 backdrop-blur-md border border-white/10 p-4 rounded-2xl space-y-2">
                            <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                                <Loader2 className="text-blue-400" size={16} />
                            </div>
                            <p className="text-white text-xs font-black uppercase tracking-widest">Real-time AI Proctoring</p>
                        </div>
                    </div>
                </div>

                <div className="relative z-10">
                    <p className="text-blue-300/40 text-[10px] font-black uppercase tracking-[0.3em]">
                        Developed by Virtusa Technologies • © 2026
                    </p>
                </div>
            </div>

            {/* Right side: Login Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-16 relative">
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-50 rounded-full blur-[120px] opacity-60 pointer-events-none" />

                <div className="w-full max-w-md relative z-10">
                    <div className="lg:hidden flex items-center gap-3 mb-12">
                        <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center">
                            <Shield className="text-blue-600" size={20} />
                        </div>
                        <span className="font-black text-blue-900 uppercase tracking-widest">SecureProctor</span>
                    </div>

                    <div className="mb-10">
                        <h1 className="text-4xl font-black text-blue-950 tracking-tighter mb-4">Candidate Login</h1>
                        <p className="text-slate-500 font-medium italic">Enter your specialized credentials to begin</p>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-5">
                            <div className="relative group">
                                <label className="text-[10px] font-black text-blue-900 uppercase tracking-widest ml-1 mb-2 block opacity-60">Candidate Username</label>
                                <div className="relative">
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                                        <User size={18} />
                                    </div>
                                    <input
                                        type="text"
                                        value={username}
                                        onChange={(e) => setUsername(e.target.value)}
                                        placeholder="e.g. CA2601"
                                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-blue-950 outline-none focus:border-blue-500 focus:bg-white focus:shadow-[0_20px_40px_rgba(30,58,138,0.05)] transition-all placeholder:text-slate-300"
                                    />
                                </div>
                            </div>

                            <div className="relative group">
                                <label className="text-[10px] font-black text-blue-900 uppercase tracking-widest ml-1 mb-2 block opacity-60">Security Password</label>
                                <div className="relative">
                                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-600 transition-colors">
                                        <Lock size={18} />
                                    </div>
                                    <input
                                        type="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-blue-950 outline-none focus:border-blue-500 focus:bg-white focus:shadow-[0_20px_40px_rgba(30,58,138,0.05)] transition-all placeholder:text-slate-300"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-5 flex gap-4">
                            <AlertCircle size={20} className="text-blue-600 shrink-0 mt-0.5" />
                            <p className="text-[11px] text-blue-900 leading-relaxed font-bold uppercase tracking-tight opacity-70">
                                This session is recorded. Ensure your camera is active and you remain in the tab throughout the assessment.
                            </p>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-[#172554] hover:bg-blue-950 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 shadow-2xl shadow-blue-900/20 active:scale-[0.98] transition-all disabled:opacity-50"
                        >
                            {loading ? <Loader2 className="animate-spin" size={18} /> : <>Verify & Secure Access <ArrowRight size={18} /></>}
                        </button>
                    </form>

                    <div className="mt-12 pt-8 border-t border-slate-100 flex justify-between items-baseline">
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">
                            Auth Ver: 2.1.0
                        </p>
                        <p className="text-[10px] text-blue-600 font-black uppercase tracking-widest">
                            Secure Link Active
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
