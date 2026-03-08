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
    <div className="min-h-screen gradient-mesh flex items-center justify-center p-4 relative overflow-hidden">
      {/* Decorative orbs */}
      <div style={{
        position: 'absolute', top: '-80px', left: '-80px',
        width: '360px', height: '360px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(102,126,234,0.25) 0%, transparent 70%)',
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute', bottom: '-100px', right: '-60px',
        width: '420px', height: '420px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(118,75,162,0.22) 0%, transparent 70%)',
        pointerEvents: 'none'
      }} />

      <div className="w-full max-w-md fade-in-up" style={{ position: 'relative', zIndex: 1 }}>
        {/* Outer glow ring */}
        <div style={{
          position: 'absolute', inset: '-2px', borderRadius: '1.4rem',
          background: 'linear-gradient(135deg, rgba(102,126,234,0.5), rgba(118,75,162,0.5))',
          filter: 'blur(12px)', zIndex: -1
        }} />

        <div className="glass-card-light overflow-hidden">
          {/* Header */}
          <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '2rem', textAlign: 'center', position: 'relative' }}>
            <div style={{
              position: 'absolute', inset: 0, opacity: 0.08,
              backgroundImage: 'linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)',
              backgroundSize: '24px 24px'
            }} />
            <div className="float" style={{ position: 'relative' }}>
              <div style={{
                width: '72px', height: '72px',
                background: 'rgba(255,255,255,0.15)',
                borderRadius: '50%', display: 'flex', alignItems: 'center',
                justifyContent: 'center', margin: '0 auto 1rem',
                border: '1px solid rgba(255,255,255,0.3)',
                boxShadow: '0 0 30px rgba(255,255,255,0.2)',
                position: 'relative'
              }}>
                <Shield size={34} color="white" />
              </div>
            </div>
            <h1 style={{ color: 'white', fontSize: '1.5rem', fontWeight: 700, margin: 0, letterSpacing: '-0.02em' }}>
              AI Proctoring
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.75)', marginTop: '0.25rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
              <Cpu size={14} /> Admin Portal
            </p>
          </div>

          {/* Form */}
          <div style={{ padding: '2rem' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 600, color: '#1e1e2e', marginBottom: '1.5rem' }}>
              Sign in to continue
            </h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              <div>
                <label className="label">Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={17} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none' }} />
                  <input
                    type="email"
                    className="input-field"
                    style={{ paddingLeft: '42px' }}
                    placeholder="admin@proctoring.com"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="label">Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={17} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af', pointerEvents: 'none' }} />
                  <input
                    type={showPass ? 'text' : 'password'}
                    className="input-field"
                    style={{ paddingLeft: '42px', paddingRight: '44px' }}
                    placeholder="••••••••"
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    required
                  />
                  <button
                    type="button"
                    style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', padding: '4px', display: 'flex' }}
                    onClick={() => setShowPass(!showPass)}
                  >
                    {showPass ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-glow" style={{ width: '100%', marginTop: '0.5rem', fontSize: '1rem' }}>
                {loading ? (
                  <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                    <span style={{ width: '18px', height: '18px', border: '2px solid rgba(255,255,255,0.4)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.8s linear infinite' }} />
                    Signing in...
                  </span>
                ) : 'Sign In →'}
              </button>
            </form>

            <div style={{
              marginTop: '1.5rem', padding: '0.875rem 1rem',
              background: 'linear-gradient(135deg, rgba(102,126,234,0.08), rgba(118,75,162,0.08))',
              border: '1px solid rgba(102,126,234,0.2)',
              borderRadius: '0.75rem', fontSize: '0.82rem', color: '#5a67d8'
            }}>
              <strong>Demo credentials:</strong> admin@proctoring.com / admin123
            </div>

            <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: '#6b7280' }}>
              Don't have an account?{' '}
              <button
                onClick={() => navigate('/register')}
                style={{ color: '#667eea', border: 'none', background: 'none', fontWeight: 600, cursor: 'pointer' }}
              >
                Register now
              </button>
            </p>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
    </div>
  );
}
