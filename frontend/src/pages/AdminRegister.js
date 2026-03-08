import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Shield, Mail, Lock, User, Cpu } from 'lucide-react';

export default function AdminRegister() {
    const [form, setForm] = useState({ name: '', email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await authAPI.adminRegister(form);
            toast.success('Registration successful! Please login.');
            navigate('/login');
        } catch (err) {
            toast.error(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen gradient-mesh flex items-center justify-center p-4 relative overflow-hidden">
            <div className="w-full max-w-md fade-in-up" style={{ position: 'relative', zIndex: 1 }}>
                <div style={{
                    position: 'absolute', inset: '-2px', borderRadius: '1.4rem',
                    background: 'linear-gradient(135deg, rgba(102,126,234,0.5), rgba(118,75,162,0.5))',
                    filter: 'blur(12px)', zIndex: -1
                }} />

                <div className="glass-card-light overflow-hidden">
                    <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '2rem', textAlign: 'center' }}>
                        <h1 style={{ color: 'white', fontSize: '1.5rem', fontWeight: 700, margin: 0 }}>Create Admin Account</h1>
                        <p style={{ color: 'rgba(255,255,255,0.75)', marginTop: '0.25rem', fontSize: '0.9rem' }}>Join the AI Proctoring Platform</p>
                    </div>

                    <div style={{ padding: '2rem' }}>
                        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
                            <div>
                                <label className="label">Full Name</label>
                                <div style={{ position: 'relative' }}>
                                    <User size={17} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                                    <input
                                        className="input-field"
                                        style={{ paddingLeft: '42px' }}
                                        placeholder="John Doe"
                                        value={form.name}
                                        onChange={e => setForm({ ...form, name: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="label">Email Address</label>
                                <div style={{ position: 'relative' }}>
                                    <Mail size={17} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                                    <input
                                        type="email"
                                        className="input-field"
                                        style={{ paddingLeft: '42px' }}
                                        placeholder="admin@example.com"
                                        value={form.email}
                                        onChange={e => setForm({ ...form, email: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="label">Password</label>
                                <div style={{ position: 'relative' }}>
                                    <Lock size={17} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
                                    <input
                                        type="password"
                                        className="input-field"
                                        style={{ paddingLeft: '42px' }}
                                        placeholder="••••••••"
                                        value={form.password}
                                        onChange={e => setForm({ ...form, password: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>

                            <button type="submit" disabled={loading} className="btn-glow" style={{ width: '100%', marginTop: '0.5rem' }}>
                                {loading ? 'Creating account...' : 'Create Account →'}
                            </button>
                        </form>

                        <p style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: '#6b7280' }}>
                            Already have an account?{' '}
                            <button
                                onClick={() => navigate('/login')}
                                style={{ color: '#667eea', border: 'none', background: 'none', fontWeight: 600, cursor: 'pointer' }}
                            >
                                Sign in
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
