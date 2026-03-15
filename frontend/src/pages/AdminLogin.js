import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Shield, Mail, Lock, Eye, EyeOff, Cpu } from 'lucide-react';

export default function AdminLogin() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await authAPI.adminLogin(form);
      login(data.token, { name: data.name, role: data.role, id: data.id });
      toast.success('Welcome back, ' + data.name);
      navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex overflow-hidden">
      {/* Left side: Admin Branding */}
      <div className="hidden lg:flex lg:w-1/3 bg-[#1e3a8a] relative flex-col justify-between p-16">
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)',
          backgroundSize: '32px 32px'
        }} />

        <div className="relative z-10">
          <div className="w-12 h-12 bg-white/10 rounded-2xl border border-white/20 flex items-center justify-center backdrop-blur-md mb-6">
            <Shield className="text-white" size={24} />
          </div>
          <h1 className="text-4xl font-black text-white tracking-tighter leading-tight">
            Control<br />
            Center.
          </h1>
          <p className="text-blue-200 mt-6 font-medium leading-relaxed max-w-xs">
            Manage assessments, monitor live sessions, and review candidate performance from your central proctoring dashboard.
          </p>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="flex items-center gap-4 text-blue-200">
            <div className="w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_8px_white]" />
            <span className="text-[10px] font-black uppercase tracking-widest">System Operational</span>
          </div>
          <p className="text-blue-400 text-[10px] font-black uppercase tracking-[0.2em]">
            Admin Ver 4.2.0 • SecureProctor
          </p>
        </div>
      </div>

      {/* Right side: Admin Form */}
      <div className="w-full lg:w-2/3 flex items-center justify-center p-8 lg:p-16 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-50 rounded-full blur-[120px] opacity-40 pointer-events-none" />

        <div className="w-full max-w-md relative z-10">
          <div className="mb-12">
            <h2 className="text-3xl font-black text-blue-950 tracking-tight mb-2 uppercase italic">Admin Access</h2>
            <div className="w-20 h-1.5 bg-blue-600 rounded-full mb-6" />
            <p className="text-slate-500 font-medium italic">Authorized personnel only beyond this point</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Email Terminal</label>
                <div className="relative">
                  <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" />
                  <input
                    type="email"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 text-sm font-bold text-blue-950 outline-none focus:border-blue-600 transition-all placeholder:text-slate-300"
                    placeholder="admin@proctoring.com"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Secure Key</label>
                <div className="relative">
                  <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 pointer-events-none" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-12 text-sm font-bold text-blue-950 outline-none focus:border-blue-600 transition-all placeholder:text-slate-300"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    required
                  />
                  <button
                    type="button"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition-colors"
                    onClick={() => setShowPass(!showPass)}
                  >
                    {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full bg-blue-600 hover:bg-blue-700 text-white py-5 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center justify-center gap-3 shadow-2xl shadow-blue-600/20 active:scale-[0.98] transition-all disabled:opacity-50">
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Accessing...
                </>
              ) : 'Open Dashboard →'}
            </button>
          </form>

          <div className="mt-12 p-6 bg-slate-50 border border-slate-100 rounded-2xl border-l-4 border-l-blue-600">
            <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest mb-2">Sandbox Credentials</p>
            <p className="text-sm font-bold text-blue-900">admin@proctoring.com <span className="text-slate-300 mx-2">|</span> admin123</p>
          </div>

          <div className="mt-10 flex justify-center">
            <button
              onClick={() => navigate('/register')}
              className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline"
            >
              Register New Instance
            </button>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  );
}
