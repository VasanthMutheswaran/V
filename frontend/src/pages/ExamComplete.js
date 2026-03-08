import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CheckCircle, Mail, Clock, BarChart3, Shield } from 'lucide-react';

const STEPS = [
    { icon: CheckCircle, label: 'Responses Recorded', desc: 'All your answers have been saved securely.', color: '#10b981' },
    { icon: BarChart3, label: 'AI Evaluation In Progress', desc: 'Your code and quiz answers are being evaluated.', color: '#667eea' },
    { icon: Shield, label: 'Proctoring Review', desc: 'AI proctoring logs are being reviewed by admins.', color: '#764ba2' },
    { icon: Mail, label: 'Results via Email', desc: 'You\'ll receive your results within 24–48 hours.', color: '#f59e0b' },
];

export default function ExamComplete() {
    const location = useLocation();
    const autoSubmit = location.state?.autoSubmit;
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        // Slight delay so animation is noticeable
        const t = setTimeout(() => setVisible(true), 80);
        return () => clearTimeout(t);
    }, []);

    return (
        <div
            className="min-h-screen gradient-mesh flex items-center justify-center p-4 relative overflow-hidden"
            style={{ fontFamily: "'Inter', sans-serif" }}
        >
            {/* BG orbs */}
            <div style={{ position: 'absolute', top: '-80px', left: '-80px', width: '380px', height: '380px', borderRadius: '50%', background: 'radial-gradient(circle,rgba(16,185,129,0.18) 0%,transparent 70%)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: '-100px', right: '-60px', width: '420px', height: '420px', borderRadius: '50%', background: 'radial-gradient(circle,rgba(102,126,234,0.2) 0%,transparent 70%)', pointerEvents: 'none' }} />

            <div
                style={{
                    maxWidth: '500px', width: '100%', position: 'relative', zIndex: 1,
                    opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(28px)',
                    transition: 'opacity 0.55s ease, transform 0.55s ease'
                }}
            >
                {/* Glow border */}
                <div style={{ position: 'absolute', inset: '-2px', borderRadius: '1.4rem', background: 'linear-gradient(135deg,rgba(16,185,129,0.45),rgba(102,126,234,0.45))', filter: 'blur(12px)', zIndex: -1 }} />

                <div className="glass-card-light overflow-hidden">
                    {/* Hero section */}
                    <div style={{
                        background: autoSubmit
                            ? 'linear-gradient(135deg, #f59e0b 0%, #f97316 100%)'
                            : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        padding: '2.25rem 2rem', textAlign: 'center', position: 'relative'
                    }}>
                        <div style={{ position: 'absolute', inset: 0, opacity: 0.07, backgroundImage: 'linear-gradient(rgba(255,255,255,0.4) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.4) 1px,transparent 1px)', backgroundSize: '24px 24px' }} />
                        <div style={{ position: 'relative' }}>
                            {/* Animated check */}
                            <div style={{
                                width: '88px', height: '88px', borderRadius: '50%',
                                background: 'rgba(255,255,255,0.2)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                margin: '0 auto 1rem',
                                border: '2px solid rgba(255,255,255,0.35)',
                                boxShadow: '0 0 40px rgba(255,255,255,0.25)',
                            }}>
                                <CheckCircle
                                    size={44}
                                    color="white"
                                    className="check-pop"
                                />
                            </div>
                            <h1 style={{ color: 'white', fontSize: '1.45rem', fontWeight: 800, margin: 0, letterSpacing: '-0.02em' }}>
                                {autoSubmit ? '⏰ Time Up — Auto-Submitted' : '🎉 Exam Submitted!'}
                            </h1>
                            <p style={{ color: 'rgba(255,255,255,0.8)', marginTop: '0.4rem', fontSize: '0.9rem' }}>
                                {autoSubmit
                                    ? 'Your answers were saved when time expired.'
                                    : 'Great job! Your responses have been recorded.'}
                            </p>
                        </div>
                    </div>

                    {/* What happens next */}
                    <div style={{ padding: '1.75rem' }}>
                        <h2 style={{ margin: '0 0 1.25rem', fontSize: '0.85rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                            What Happens Next
                        </h2>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0' }}>
                            {STEPS.map((step, i) => {
                                const Icon = step.icon;
                                const isLast = i === STEPS.length - 1;
                                return (
                                    <div
                                        key={step.label}
                                        style={{
                                            display: 'flex', gap: '1rem', alignItems: 'flex-start',
                                            opacity: visible ? 1 : 0,
                                            transform: visible ? 'translateX(0)' : 'translateX(-12px)',
                                            transition: `opacity 0.4s ${0.15 + i * 0.1}s ease, transform 0.4s ${0.15 + i * 0.1}s ease`
                                        }}
                                    >
                                        {/* Timeline */}
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
                                            <div style={{
                                                width: '36px', height: '36px', borderRadius: '50%',
                                                background: `${step.color}18`,
                                                border: `2px solid ${step.color}40`,
                                                display: 'flex', alignItems: 'center', justifyContent: 'center'
                                            }}>
                                                <Icon size={16} color={step.color} />
                                            </div>
                                            {!isLast && <div style={{ width: '2px', height: '28px', background: '#f0f0f0', margin: '4px 0' }} />}
                                        </div>

                                        {/* Text */}
                                        <div style={{ paddingBottom: isLast ? 0 : '0.5rem', paddingTop: '6px' }}>
                                            <p style={{ margin: 0, fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>{step.label}</p>
                                            <p style={{ margin: '2px 0 0', color: '#9ca3af', fontSize: '0.8rem' }}>{step.desc}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Footer note */}
                        <div style={{
                            marginTop: '1.5rem',
                            background: 'linear-gradient(135deg, rgba(102,126,234,0.07), rgba(118,75,162,0.07))',
                            border: '1px solid rgba(102,126,234,0.18)',
                            borderRadius: '0.875rem', padding: '1rem',
                            display: 'flex', alignItems: 'center', gap: '10px'
                        }}>
                            <Clock size={16} color="#667eea" style={{ flexShrink: 0 }} />
                            <p style={{ margin: 0, fontSize: '0.82rem', color: '#5a67d8', lineHeight: 1.5 }}>
                                Results will be shared to your email within <strong>24–48 hours</strong>. You may close this window.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
