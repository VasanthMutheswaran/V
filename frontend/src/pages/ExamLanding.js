import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { examAPI } from '../services/api';
import { Shield, Clock, Code, HelpCircle, Camera, CheckCircle, AlertCircle, ArrowRight, Cpu, Settings2 } from 'lucide-react';
import toast from 'react-hot-toast';
import DeviceCheck from '../components/Candidate/DeviceCheck';
import ConnectivityStatus from '../components/Common/ConnectivityStatus';

export function ExamLanding() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [compatibilityPassed, setCompatibilityPassed] = useState(false);

  useEffect(() => {
    // Check if system check was passed for this token
    const isPassed = sessionStorage.getItem(`systemCheck_${token}`) === 'passed';
    setCompatibilityPassed(isPassed);

    examAPI.startExam(token)
      .then(({ data }) => {
        setExam(data);
      })
      .catch((err) => {
        const msg = err.response?.data?.message || 'Invalid or expired test link';
        toast.error(msg);
      })
      .finally(() => setLoading(false));
  }, [token]);

  const handleStart = async () => {
    if (!compatibilityPassed) {
      toast.error('System check required!');
      return navigate(`/exam/check/${token}`);
    }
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
    <div className="min-h-screen bg-blue-950 flex items-center justify-center">
      <div style={{ textAlign: 'center', color: 'white' }}>
        <div style={{ width: '52px', height: '52px', border: '3px solid rgba(255,255,255,0.1)', borderTopColor: 'white', borderRadius: '50%', animation: 'spin 0.85s linear infinite', margin: '0 auto 1.5rem', boxShadow: '0 0 40px rgba(59,130,246,0.2)' }} />
        <p style={{ color: 'white', fontWeight: 900, fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '0.2em' }}>Initializing Secure Session…</p>
      </div>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (!exam) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white border border-blue-100 rounded-[2rem] shadow-2xl" style={{ maxWidth: '420px', width: '100%', padding: '3rem', textAlign: 'center' }}>
        <div style={{ width: '80px', height: '80px', background: '#fdf2f2', border: '1px solid #fee2e2', borderRadius: '24px', display: 'flex', alignItems: 'center', justifyCenter: 'center', margin: '0 auto 1.5rem' }}>
          <AlertCircle size={40} color="#ef4444" />
        </div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 900, color: '#1e3a8a', marginBottom: '0.75rem', textTransform: 'uppercase' }}>Session Expired</h2>
        <p style={{ color: '#64748b', fontSize: '0.95rem', fontWeight: 500 }}>This assessment link is no longer valid or authentication failed.</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#1e3a8a 2px, transparent 2px)', backgroundSize: '32px 32px' }} />
      <div className="w-full max-w-4xl" style={{ position: 'relative', zIndex: 1 }}>
        <div className="w-full max-w-lg mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white rounded-[2.5rem] shadow-[0_40px_100px_rgba(30,58,138,0.1)] border border-blue-100 overflow-hidden">
            {/* Header */}
            <div style={{ background: '#172554', padding: '3.5rem 2rem', textAlign: 'center', position: 'relative' }}>
              <div style={{ position: 'absolute', inset: 0, opacity: 0.05, backgroundImage: 'linear-gradient(rgba(255,255,255,0.4) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.4) 1px,transparent 1px)', backgroundSize: '30px 30px' }} />
              <div style={{ width: '64px', height: '64px', background: 'rgba(255,255,255,0.05)', borderRadius: '20px', border: '1.5px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
                <Shield size={32} color="white" />
              </div>
              <h1 style={{ color: 'white', fontSize: '1.75rem', fontWeight: 900, margin: 0, letterSpacing: '-0.04em', textTransform: 'uppercase' }}>{exam.assessmentTitle}</h1>
              <p style={{ color: '#93c5fd', marginTop: '0.75rem', fontSize: '0.9rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <Cpu size={14} /> Candidate: {exam.candidateName}
              </p>
              <div style={{ position: 'absolute', top: '20px', right: '20px' }}>
                <ConnectivityStatus minimal />
              </div>
            </div>

            <div style={{ padding: '2rem' }}>
              {/* Info cards */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginBottom: '2rem' }}>
                {[
                  { icon: Clock, label: 'DURATION', value: `${exam.durationMinutes}m` },
                  { icon: Code, label: 'CODING', value: exam.codingQuestions?.length || 0 },
                  { icon: HelpCircle, label: 'QUIZ', value: exam.quizQuestions?.length || 0 },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} style={{ background: '#f8faff', borderRadius: '1.25rem', padding: '1.25rem 0.5rem', textAlign: 'center', border: '1.5px solid #eff6ff' }}>
                    <Icon size={20} color="#1e40af" style={{ display: 'block', margin: '0 auto 0.6rem' }} />
                    <p style={{ margin: 0, fontWeight: 900, color: '#1e3a8a', fontSize: '1.25rem' }}>{value}</p>
                    <p style={{ margin: 0, fontSize: '0.65rem', color: '#60a5fa', fontWeight: 900, marginTop: '2px', letterSpacing: '1.5px' }}>{label}</p>
                  </div>
                ))}
              </div>

              {/* Status Section */}
              <div style={{
                border: '2px solid',
                borderColor: compatibilityPassed ? '#dcfce7' : '#fee2e2',
                borderRadius: '1.5rem',
                padding: '1.5rem',
                marginBottom: '1.5rem',
                background: compatibilityPassed ? '#f0fdf4' : '#fef2f2',
                transition: 'all 0.3s ease'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{
                      width: '48px', height: '48px',
                      borderRadius: '14px',
                      background: compatibilityPassed ? '#16a34a' : '#ef4444',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      color: 'white',
                      boxShadow: '0 8px 16px rgba(0,0,0,0.05)'
                    }}>
                      {compatibilityPassed ? <CheckCircle size={22} /> : <Settings2 size={22} />}
                    </div>
                    <div>
                      <h3 style={{ margin: 0, fontWeight: 900, color: compatibilityPassed ? '#166534' : '#991b1b', fontSize: '0.9rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        System Calibration
                      </h3>
                      <p style={{ margin: '2px 0 0', fontSize: '0.75rem', color: compatibilityPassed ? '#15803d' : '#b91c1c', fontWeight: 700 }}>
                        {compatibilityPassed ? 'INTEGRITY VERIFIED' : 'CALIBRATION REQUIRED'}
                      </p>
                    </div>
                  </div>
                  {!compatibilityPassed && (
                    <button
                      onClick={() => navigate(`/exam/check/${token}`)}
                      className="bg-red-600 text-white px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-red-700 transition shadow-lg active:scale-95"
                    >
                      Run Check
                    </button>
                  )}
                </div>
              </div>

              {/* Rules */}
              <div style={{ background: '#f8faff', border: '1px solid #eff6ff', borderRadius: '1.5rem', padding: '1.5rem', marginBottom: '1.5rem', borderLeft: '5px solid #172554' }}>
                <h3 style={{ margin: '0 0 1rem', fontWeight: 900, color: '#172554', fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '1px' }}>Proctoring Protocol</h3>
                <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  {[
                    'Live facial/audio stream analyzed by AI',
                    'Multi-face detection flags violation',
                    'Browser locking mechanism active',
                    'Zero tolerance for resource switching',
                  ].map(rule => (
                    <li key={rule} style={{ fontSize: '0.75rem', color: '#1e3a8a', fontWeight: 700, display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                      <span style={{ marginTop: '2px', flexShrink: 0, color: '#93c5fd' }}>■</span> {rule}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Agreement */}
              <label style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', cursor: 'pointer', marginBottom: '1.8rem' }}>
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={e => setAgreed(e.target.checked)}
                  style={{ marginTop: '3px', width: '18px', height: '18px', accentColor: '#172554', cursor: 'pointer' }}
                />
                <span style={{ fontSize: '0.8rem', color: '#64748b', lineHeight: 1.5, fontWeight: 700, textTransform: 'uppercase' }}>
                  I consent to continuous proctoring monitoring for integrity review.
                </span>
              </label>

              <button
                onClick={handleStart}
                disabled={starting || !agreed || !compatibilityPassed}
                className={`w-full py-5 rounded-2xl font-black uppercase tracking-[0.2em] text-xs transition-all flex items-center justify-center gap-3 shadow-2xl ${compatibilityPassed && agreed
                  ? 'bg-[#172554] text-white hover:bg-[#1e3a8a] shadow-blue-900/10 active:scale-[0.98]'
                  : 'bg-slate-100 text-slate-300 border border-slate-200 cursor-not-allowed'
                  }`}
              >
                {starting ? 'Initiating Session…' : compatibilityPassed ? <>Enter Exam Room <ArrowRight size={18} /></> : <>Locked: Complete System Check</>}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ExamLanding;
