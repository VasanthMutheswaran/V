import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { examAPI } from '../services/api';
import { Shield, Clock, Code, HelpCircle, Camera, CheckCircle, AlertCircle, ArrowRight, Cpu } from 'lucide-react';
import toast from 'react-hot-toast';

export function ExamLanding() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [cameraOk, setCameraOk] = useState(null);
  const [agreed, setAgreed] = useState(false);

  useEffect(() => {
    console.log('ExamLanding: Starting exam with token:', token);
    examAPI.startExam(token)
      .then(({ data }) => {
        console.log('ExamLanding: Success!');
        setExam(data);
      })
      .catch((err) => {
        console.error('ExamLanding Error:', err.response?.data || err.message);
        const msg = err.response?.data?.message || 'Invalid or expired test link';
        toast.error(msg);
      })
      .finally(() => setLoading(false));

    navigator.mediaDevices?.getUserMedia({ video: true })
      .then(stream => { stream.getTracks().forEach(t => t.stop()); setCameraOk(true); })
      .catch(() => setCameraOk(false));
  }, [token]);

  const handleStart = async () => {
    if (!agreed) return toast.error('Please agree to the terms');
    setStarting(true);

    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch (err) {
      console.warn('Fullscreen request failed:', err);
    }

    sessionStorage.setItem('examData', JSON.stringify(exam));
    navigate(`/exam/room/${exam.sessionId}`);
  };

  if (loading) return (
    <div className="min-h-screen gradient-mesh flex items-center justify-center">
      <div style={{ textAlign: 'center', color: 'white' }}>
        <div style={{ width: '52px', height: '52px', border: '3px solid rgba(255,255,255,0.25)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.85s linear infinite', margin: '0 auto 1rem' }} />
        <p style={{ opacity: 0.7, fontSize: '0.9rem' }}>Loading your assessment…</p>
      </div>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (!exam) return (
    <div className="min-h-screen gradient-mesh flex items-center justify-center p-4">
      <div className="glass-card-light" style={{ maxWidth: '420px', width: '100%', padding: '2.5rem', textAlign: 'center' }}>
        <div style={{ width: '72px', height: '72px', background: 'rgba(239,68,68,0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
          <AlertCircle size={34} color="#ef4444" />
        </div>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#1e1e2e', marginBottom: '0.5rem' }}>Invalid Test Link</h2>
        <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>This link is invalid or has expired. Please contact the administrator.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen gradient-mesh flex items-center justify-center p-4 relative overflow-hidden">
      {/* BG orbs */}
      <div style={{ position: 'absolute', top: '-60px', left: '-60px', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle,rgba(102,126,234,0.2) 0%,transparent 70%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '-80px', right: '-40px', width: '350px', height: '350px', borderRadius: '50%', background: 'radial-gradient(circle,rgba(118,75,162,0.18) 0%,transparent 70%)', pointerEvents: 'none' }} />

      <div className="w-full max-w-lg fade-in-up" style={{ position: 'relative', zIndex: 1 }}>
        {/* Glow border */}
        <div style={{ position: 'absolute', inset: '-2px', borderRadius: '1.4rem', background: 'linear-gradient(135deg,rgba(102,126,234,0.4),rgba(118,75,162,0.4))', filter: 'blur(10px)', zIndex: -1 }} />

        <div className="glass-card-light overflow-hidden">
          {/* Header */}
          <div style={{ background: 'linear-gradient(135deg,#667eea 0%,#764ba2 100%)', padding: '1.75rem 2rem', textAlign: 'center', position: 'relative' }}>
            <div style={{ position: 'absolute', inset: 0, opacity: 0.07, backgroundImage: 'linear-gradient(rgba(255,255,255,0.4) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.4) 1px,transparent 1px)', backgroundSize: '24px 24px' }} />
            <div className="float" style={{ position: 'relative' }}>
              <Shield size={38} color="white" style={{ margin: '0 auto 0.75rem', display: 'block' }} />
            </div>
            <h1 style={{ color: 'white', fontSize: '1.35rem', fontWeight: 700, margin: 0, letterSpacing: '-0.01em' }}>{exam.assessmentTitle}</h1>
            <p style={{ color: 'rgba(255,255,255,0.75)', marginTop: '0.3rem', fontSize: '0.9rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}>
              <Cpu size={13} /> Welcome, {exam.candidateName}
            </p>
          </div>

          <div style={{ padding: '1.5rem' }}>
            {/* Info cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '0.75rem', marginBottom: '1.25rem' }}>
              {[
                { icon: Clock, label: 'Duration', value: `${exam.durationMinutes} min`, bg: 'rgba(102,126,234,0.08)', color: '#667eea' },
                { icon: Code, label: 'Coding Qs', value: exam.codingQuestions?.length || 0, bg: 'rgba(16,185,129,0.08)', color: '#10b981' },
                { icon: HelpCircle, label: 'Quiz Qs', value: exam.quizQuestions?.length || 0, bg: 'rgba(245,158,11,0.08)', color: '#f59e0b' },
              ].map(({ icon: Icon, label, value, bg, color }) => (
                <div key={label} style={{ background: bg, borderRadius: '0.75rem', padding: '0.875rem 0.5rem', textAlign: 'center', border: `1px solid ${color}22` }}>
                  <Icon size={18} color={color} style={{ display: 'block', margin: '0 auto 0.4rem' }} />
                  <p style={{ margin: 0, fontWeight: 700, color: '#1e1e2e', fontSize: '1.05rem' }}>{value}</p>
                  <p style={{ margin: 0, fontSize: '0.72rem', color: '#9ca3af', marginTop: '1px' }}>{label}</p>
                </div>
              ))}
            </div>

            {/* System check */}
            <div style={{ border: '1px solid #f0f0f0', borderRadius: '0.875rem', padding: '1rem', marginBottom: '1.1rem' }}>
              <h3 style={{ margin: '0 0 0.75rem', fontWeight: 600, color: '#374151', fontSize: '0.9rem' }}>System Check</h3>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.875rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px', color: '#6b7280' }}>
                  <Camera size={15} /> Camera Access
                </div>
                {cameraOk === null && <span style={{ color: '#9ca3af', fontSize: '0.82rem' }}>Checking…</span>}
                {cameraOk === true && (
                  <span style={{ color: '#10b981', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 500, position: 'relative' }}>
                    <span style={{ width: '8px', height: '8px', background: '#10b981', borderRadius: '50%', display: 'inline-block', boxShadow: '0 0 0 3px rgba(16,185,129,0.2)', animation: 'camPulse 1.5s ease infinite' }} />
                    Ready
                  </span>
                )}
                {cameraOk === false && (
                  <span style={{ color: '#ef4444', display: 'flex', alignItems: 'center', gap: '5px', fontWeight: 500 }}>
                    <AlertCircle size={13} /> Not Found
                  </span>
                )}
              </div>
            </div>

            {/* Rules */}
            <div style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.25)', borderRadius: '0.875rem', padding: '1rem', marginBottom: '1.1rem', borderLeft: '3px solid #f59e0b' }}>
              <h3 style={{ margin: '0 0 0.6rem', fontWeight: 600, color: '#92400e', fontSize: '0.88rem' }}>⚠️ Important Rules</h3>
              <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                {[
                  'Do not switch browser tabs or windows',
                  'Keep your face visible to the camera at all times',
                  'No external help or resources allowed',
                  'Violations will be recorded and reviewed',
                  'Exam will auto-submit when time expires',
                ].map(rule => (
                  <li key={rule} style={{ fontSize: '0.82rem', color: '#b45309', display: 'flex', alignItems: 'flex-start', gap: '6px' }}>
                    <span style={{ marginTop: '1px', flexShrink: 0 }}>•</span> {rule}
                  </li>
                ))}
              </ul>
            </div>

            {/* Agreement */}
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', cursor: 'pointer', marginBottom: '1.1rem' }}>
              <input
                type="checkbox"
                checked={agreed}
                onChange={e => setAgreed(e.target.checked)}
                style={{ marginTop: '2px', width: '16px', height: '16px', accentColor: '#667eea', cursor: 'pointer' }}
              />
              <span style={{ fontSize: '0.83rem', color: '#6b7280', lineHeight: 1.5 }}>
                I agree to the terms and conditions. I understand this exam is monitored by AI and any violations will be logged.
              </span>
            </label>

            <button
              onClick={handleStart}
              disabled={starting || !agreed}
              className="btn-glow"
              style={{ width: '100%', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              {starting ? 'Starting…' : <><span>Start Exam</span><ArrowRight size={17} /></>}
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
        @keyframes camPulse{0%,100%{box-shadow:0 0 0 3px rgba(16,185,129,0.2)}50%{box-shadow:0 0 0 6px rgba(16,185,129,0)}}
      `}</style>
    </div>
  );
}

export default ExamLanding;
