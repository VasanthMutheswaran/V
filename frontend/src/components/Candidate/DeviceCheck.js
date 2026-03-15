import React, { useState, useEffect, useRef } from 'react';
import { Camera, Mic, Volume2, CheckCircle, AlertCircle, Play, Settings, ShieldCheck, ChevronRight, RefreshCw, Wifi } from 'lucide-react';
import { useConnectivity } from '../../hooks/useConnectivity';

const DeviceCheck = ({ onComplete }) => {
    const { isOnline, status: netStatus, latency } = useConnectivity();
    const [step, setStep] = useState(1);
    const [mediaStream, setMediaStream] = useState(null);
    const [cameraStatus, setCameraStatus] = useState('idle'); // idle, checking, success, error, liveness_check
    const [micStatus, setMicStatus] = useState('idle');
    const [speakerStatus, setSpeakerStatus] = useState('idle');
    const [audioLevel, setAudioLevel] = useState(0);
    const videoRef = useRef(null);
    const audioContextRef = useRef(null);
    const analyserRef = useRef(null);
    const animationFrameRef = useRef(null);
    const canvasRef = useRef(null);

    const steps = [
        { id: 1, title: 'Introduction', icon: ShieldCheck },
        { id: 2, title: 'Camera', icon: Camera },
        { id: 3, title: 'Microphone', icon: Mic },
        { id: 4, title: 'Speaker', icon: Volume2 },
        { id: 5, title: 'Network', icon: Wifi },
        { id: 6, title: 'Ready', icon: CheckCircle },
    ];

    useEffect(() => {
        if (cameraStatus === 'liveness_check') {
            // Wait 1.5 seconds for the camera to adjust to lighting
            const timer = setTimeout(async () => {
                if (videoRef.current && canvasRef.current) {
                    try {
                        const video = videoRef.current;
                        const canvas = canvasRef.current;
                        canvas.width = video.videoWidth;
                        canvas.height = video.videoHeight;
                        const ctx = canvas.getContext('2d');
                        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

                        const base64Image = canvas.toDataURL('image/jpeg', 0.8);

                        const response = await fetch('http://127.0.0.1:5000/analyze', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ image: base64Image, sessionId: 'device-check' })
                        });

                        if (!response.ok) {
                            throw new Error(`AI Backend responded with status: ${response.status}`);
                        }

                        const result = await response.json();
                        console.log('AI Analysis Result:', result);

                        if (result.face_count === 1) {
                            setCameraStatus('success');
                        } else {
                            setCameraStatus('error');
                            console.error(`AI Verification Rejected: ${result.face_count} faces detected. Expected: 1`);
                        }
                    } catch (err) {
                        console.error('CRITICAL: AI Service Communication Failure:', err);
                        setCameraStatus('error');
                    }
                }
            }, 2500);

            return () => clearTimeout(timer);
        }
    }, [cameraStatus]);

    useEffect(() => {
        return () => {
            stopMedia();
        };
    }, []);

    const stopMedia = () => {
        if (mediaStream) {
            mediaStream.getTracks().forEach(track => track.stop());
        }
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
        }
    };

    const startCamera = async () => {
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            console.error('Browser does not support camera access');
            setCameraStatus('error');
            return;
        }
        setCameraStatus('checking');
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { width: 1280, height: 720, facingMode: 'user' }
            });
            setMediaStream(stream);
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
            }
            setCameraStatus('liveness_check');
        } catch (err) {
            console.error('Camera access denied or failed:', err);
            setCameraStatus('error');
        }
    };

    const startMic = async () => {
        setMicStatus('checking');
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            setMediaStream(stream);

            audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
            analyserRef.current = audioContextRef.current.createMediaStreamSource(stream);
            const analyser = audioContextRef.current.createAnalyser();
            analyser.fftSize = 256;
            analyserRef.current.connect(analyser);

            const dataArray = new Uint8Array(analyser.frequencyBinCount);
            const updateLevel = () => {
                analyser.getByteFrequencyData(dataArray);
                const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
                setAudioLevel(average * 2); // Scale for better visibility
                animationFrameRef.current = requestAnimationFrame(updateLevel);
                if (average > 5) setMicStatus('success');
            };
            updateLevel();
        } catch (err) {
            console.error('Microphone access denied:', err);
            setMicStatus('error');
        }
    };

    const testSpeaker = () => {
        setSpeakerStatus('checking');
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3');
        audio.play().then(() => {
            // Logic to wait for user confirmation or just mark success
        }).catch(err => {
            console.error('Speaker test failed:', err);
            setSpeakerStatus('error');
        });
    };

    const handleNext = () => {
        if (step === 2 && cameraStatus !== 'success') return;
        if (step === 3 && micStatus !== 'success') return;
        if (step === 4 && speakerStatus !== 'success') return;
        if (step === 5 && (!isOnline || netStatus === 'Poor')) return;

        if (step < 6) {
            stopMedia();
            setStep(step + 1);
        } else {
            onComplete();
        }
    };

    const renderProgress = () => (
        <div className="flex items-center justify-between mb-12 px-2">
            {steps.map((s, i) => (
                <div key={s.id} className="flex items-center flex-1 last:flex-none">
                    <div className={`flex flex-col items-center relative`}>
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${step >= s.id ? 'bg-blue-900 text-white shadow-lg scale-110' : 'bg-blue-50 text-blue-300'
                            }`}>
                            <s.icon size={22} strokeWidth={step >= s.id ? 2.5 : 1.5} />
                        </div>
                        <span className={`absolute -bottom-8 text-[9px] font-black uppercase tracking-[0.15em] whitespace-nowrap ${step >= s.id ? 'text-blue-950' : 'text-blue-200'
                            }`}>
                            {s.title}
                        </span>
                    </div>
                    {i < steps.length - 1 && (
                        <div className={`h-1 flex-1 mx-3 rounded-full transition-all duration-700 ${step > s.id ? 'bg-blue-900' : 'bg-blue-50'
                            }`} />
                    )}
                </div>
            ))}
        </div>
    );

    return (
        <div className="w-full max-w-2xl mx-auto overflow-hidden animate-in fade-in zoom-in duration-700 bg-white border border-blue-100 shadow-[0_40px_100px_rgba(30,58,138,0.08)] rounded-[2.5rem]">
            <div className="p-10">
                <h2 className="text-3xl font-black text-blue-950 mb-3 tracking-tighter flex items-center gap-4">
                    <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-900 shadow-inner">
                        <Settings />
                    </div>
                    System Calibration
                </h2>
                <p className="text-blue-400 font-medium mb-10 text-sm tracking-wide">Securing your hardware environment for AI-monitored examination.</p>

                {renderProgress()}

                <div className="min-h-[340px] flex flex-col items-center justify-center p-8 bg-slate-50 rounded-[2rem] border border-blue-50 mb-10 relative group overflow-hidden shadow-inner">
                    {step === 1 && (
                        <div className="text-center max-w-sm fade-in">
                            <div className="w-24 h-24 bg-white rounded-[2rem] shadow-xl flex items-center justify-center mx-auto mb-8 text-blue-900 transition-all hover:scale-110 border border-blue-50">
                                <ShieldCheck size={48} />
                            </div>
                            <h3 className="text-2xl font-black text-blue-950 mb-4 tracking-tight">Security Protocol</h3>
                            <p className="text-blue-500 text-sm leading-relaxed mb-8 font-medium">
                                To maintain integrity, we must verify your biometric inputs. This process takes less than 60 seconds.
                            </p>
                            <button onClick={() => setStep(2)} className="bg-blue-900 hover:bg-blue-800 text-white px-10 py-4 rounded-2xl text-[11px] font-black uppercase tracking-[0.2em] transition-all flex items-center gap-3 mx-auto shadow-xl hover:shadow-blue-900/20 active:scale-95">
                                Initialize Check <ChevronRight size={18} />
                            </button>
                        </div>
                    )}

                    {step === 2 && (
                        <div className="w-full text-center fade-in">
                            <div className="relative w-full aspect-video bg-blue-950 rounded-[1.5rem] overflow-hidden shadow-2xl mb-8 border-8 border-white transition-all duration-500">
                                <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
                                <canvas ref={canvasRef} className="hidden" />

                                {cameraStatus !== 'success' && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-blue-950/95 text-white z-30 backdrop-blur-sm">
                                        {cameraStatus === 'idle' && (
                                            <div className="flex flex-col items-center gap-6 px-8 text-center">
                                                <div className="w-20 h-20 bg-blue-900/30 rounded-3xl flex items-center justify-center text-blue-400">
                                                    <Camera size={40} />
                                                </div>
                                                <p className="text-xs font-bold text-blue-100 max-w-[200px] leading-relaxed uppercase tracking-widest">Awaiting camera permission feedback.</p>
                                                <button onClick={startCamera} className="bg-white text-blue-950 px-8 py-3 rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-blue-50 transition-all shadow-xl active:scale-95">
                                                    Grant Access
                                                </button>
                                            </div>
                                        )}
                                        {cameraStatus === 'checking' && (
                                            <div className="flex flex-col items-center gap-4">
                                                <RefreshCw className="animate-spin text-blue-400" size={40} />
                                                <span className="text-xs font-black uppercase tracking-widest text-blue-300">Syncing Media...</span>
                                            </div>
                                        )}
                                        {cameraStatus === 'liveness_check' && (
                                            <div className="flex flex-col items-center gap-4 text-center">
                                                <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-blue-950 shadow-2xl animate-pulse">
                                                    <ShieldCheck size={28} />
                                                </div>
                                                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-200">Analyzing Biometrics...</span>
                                            </div>
                                        )}
                                        {cameraStatus === 'error' && (
                                            <div className="flex flex-col items-center gap-6 px-8 text-center">
                                                <div className="w-20 h-20 bg-red-900/30 rounded-3xl flex items-center justify-center text-red-400">
                                                    <AlertCircle size={40} />
                                                </div>
                                                <p className="text-xs font-bold text-red-100 max-w-[200px] leading-relaxed uppercase tracking-widest">Hardware Blocked or AI Service Offline.</p>
                                                <button onClick={startCamera} className="bg-white text-red-950 px-8 py-3 rounded-xl font-black uppercase tracking-widest text-[10px] hover:bg-red-50 transition-all shadow-xl active:scale-95">
                                                    Try Re-granting Access
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                                {cameraStatus === 'success' && (
                                    <div className="absolute top-6 right-6 bg-blue-950/80 backdrop-blur-md text-white px-4 py-2 rounded-xl text-[10px] font-black tracking-widest flex items-center gap-2 border border-white/20">
                                        <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" /> SECURE FEED
                                    </div>
                                )}
                            </div>
                            {cameraStatus === 'success' && (
                                <div className="bg-blue-900 text-white p-5 rounded-2xl border border-blue-800 flex items-center gap-4 justify-center mb-8 shadow-xl animate-in slide-in-from-bottom-2">
                                    <CheckCircle size={24} className="text-green-400" />
                                    <span className="font-black text-xs uppercase tracking-widest">Facial identity confirmed</span>
                                </div>
                            )}
                            {cameraStatus === 'error' && (
                                <div className="bg-red-50 text-red-900 p-6 rounded-[2rem] border border-red-100 flex flex-col gap-4 mb-8 shadow-xl animate-in slide-in-from-bottom-2">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-red-100 rounded-2xl flex items-center justify-center text-red-600">
                                            <AlertCircle size={28} />
                                        </div>
                                        <div className="text-left">
                                            <p className="font-black text-sm uppercase tracking-tight">AI Identity Verification Failed</p>
                                            <p className="text-[10px] font-bold text-red-500 uppercase tracking-widest italic">Check lighting or position</p>
                                        </div>
                                    </div>
                                    <button onClick={startCamera} className="w-full bg-red-900 py-4 rounded-xl text-white text-[10px] font-black uppercase tracking-widest hover:bg-red-800 transition shadow-lg active:scale-95">
                                        Re-initialize Verification
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {step === 3 && (
                        <div className="w-full text-center fade-in">
                            <div className="w-28 h-28 bg-white rounded-3xl shadow-xl border border-blue-50 flex items-center justify-center mx-auto mb-10 text-blue-900 relative transition-all hover:scale-105">
                                <Mic size={48} />
                                {micStatus === 'success' && (
                                    <div className="absolute -bottom-3 -right-3 bg-green-500 text-white p-2.5 rounded-2xl border-4 border-white shadow-lg animate-in zoom-in">
                                        <CheckCircle size={20} />
                                    </div>
                                )}
                            </div>
                            <h3 className="text-2xl font-black text-blue-950 mb-3 tracking-tight">Audio Analysis</h3>
                            <p className="text-blue-400 text-sm mb-10 font-medium">Please speak clearly to calibrate noise reduction filters.</p>

                            <div className="w-full max-w-sm mx-auto h-6 bg-slate-200 rounded-full overflow-hidden mb-10 border-4 border-white shadow-inner relative">
                                <div
                                    className={`h-full transition-all duration-75 ${audioLevel > 10 ? 'bg-blue-900 shadow-[0_0_15px_rgba(30,58,138,0.4)]' : 'bg-blue-200'}`}
                                    style={{ width: `${Math.min(audioLevel, 100)}%` }}
                                />
                                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                                    <div className="w-full h-[1px] bg-white/20" />
                                </div>
                            </div>

                            {micStatus === 'idle' && (
                                <button onClick={startMic} className="bg-blue-900 hover:bg-blue-800 text-white px-10 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all shadow-xl active:scale-95">Calibrate Mic</button>
                            )}
                            {micStatus === 'success' && (
                                <p className="text-blue-950 font-black flex items-center justify-center gap-3 text-sm uppercase tracking-widest">
                                    <CheckCircle size={20} className="text-green-500" /> Sensitivity Confirmed
                                </p>
                            )}
                            {micStatus === 'error' && (
                                <p className="text-red-900 font-black flex items-center justify-center gap-3 text-sm uppercase tracking-widest">
                                    <AlertCircle size={20} className="text-red-500" /> Input Restricted
                                </p>
                            )}
                        </div>
                    )}

                    {step === 4 && (
                        <div className="w-full text-center fade-in">
                            <div className="w-28 h-28 bg-white rounded-3xl shadow-xl flex items-center justify-center mx-auto mb-10 text-blue-900 border border-blue-50 transition-all hover:rotate-3">
                                <Volume2 size={48} />
                            </div>
                            <h3 className="text-2xl font-black text-blue-950 mb-3 tracking-tight">Audio Loop-back</h3>
                            <p className="text-blue-400 text-sm mb-10 font-medium">Test your speakers to ensure proctoring alerts are audible.</p>

                            <button
                                onClick={testSpeaker}
                                className={`flex items-center gap-4 px-10 py-5 rounded-[2rem] font-black uppercase tracking-widest mx-auto transition-all text-[11px] shadow-xl ${speakerStatus === 'checking' ? 'bg-blue-950 text-white' : 'bg-white border-2 border-blue-50 text-blue-900 hover:bg-blue-50'
                                    }`}
                            >
                                <Play size={20} fill={speakerStatus === 'checking' ? 'white' : 'currentColor'} />
                                Play Sonic Pulse
                            </button>

                            {speakerStatus === 'checking' && (
                                <div className="mt-12 flex flex-col items-center gap-6 animate-in slide-in-from-top-2">
                                    <p className="text-blue-950 font-black text-sm uppercase tracking-widest">Did you hear the signal?</p>
                                    <div className="flex gap-6">
                                        <button onClick={() => setSpeakerStatus('success')} className="bg-blue-900 text-white px-10 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-blue-800 transition shadow-lg active:scale-95">Verified</button>
                                        <button onClick={() => setSpeakerStatus('error')} className="bg-white border-2 border-blue-50 text-blue-900 px-10 py-3 rounded-2xl text-[11px] font-black uppercase tracking-widest hover:bg-blue-50 transition active:scale-95">Failed</button>
                                    </div>
                                </div>
                            )}
                            {speakerStatus === 'success' && (
                                <p className="mt-12 text-blue-950 font-black flex items-center justify-center gap-3 text-sm uppercase tracking-widest">
                                    <CheckCircle size={20} className="text-green-500" /> Output Fully Operational
                                </p>
                            )}
                        </div>
                    )}

                    {step === 5 && (
                        <div className="w-full text-center fade-in">
                            <div className="w-28 h-28 bg-white rounded-3xl shadow-xl flex items-center justify-center mx-auto mb-10 text-blue-900 border border-blue-50 transition-all hover:scale-110">
                                {isOnline ? <Wifi size={48} /> : <WifiOff size={48} />}
                            </div>
                            <h3 className="text-2xl font-black text-blue-950 mb-3 tracking-tight">Bandwidth Analysis</h3>
                            <p className="text-blue-400 text-sm mb-10 font-medium">Measuring latency to ensure real-time AI monitoring stability.</p>

                            <div className="max-w-xs mx-auto space-y-4">
                                <div style={{
                                    padding: '20px',
                                    borderRadius: '24px',
                                    background: isOnline ? (netStatus === 'Poor' ? '#fffbeb' : '#f0fdf4') : '#fef2f2',
                                    border: '2px solid',
                                    borderColor: isOnline ? (netStatus === 'Poor' ? '#fde68a' : '#dcfce7') : '#fee2e2',
                                    transition: 'all 0.3s ease'
                                }}>
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-[10px] font-black uppercase tracking-widest text-blue-900">Connection</span>
                                        <span className={`text-[10px] font-black uppercase tracking-widest ${isOnline ? (netStatus === 'Poor' ? 'text-amber-600' : 'text-green-600') : 'text-red-600'}`}>
                                            {isOnline ? netStatus : 'OFFLINE'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className={`w-3 h-3 rounded-full ${isOnline ? (netStatus === 'Poor' ? 'bg-amber-500 animate-pulse' : 'bg-green-500') : 'bg-red-500'}`} />
                                        <span className="text-xl font-black text-blue-950 tabular-nums">{isOnline ? `${latency}ms` : '--'}</span>
                                    </div>
                                </div>

                                <p className="text-[10px] text-blue-400 font-bold uppercase tracking-wider leading-relaxed">
                                    {netStatus === 'Excellent' || netStatus === 'Good'
                                        ? 'Your connection is optimal for secure examination.'
                                        : 'A stable connection is required to proceed.'}
                                </p>
                            </div>
                        </div>
                    )}

                    {step === 6 && (
                        <div className="text-center fade-in">
                            <div className="w-28 h-28 bg-blue-900/5 rounded-full flex items-center justify-center mx-auto mb-8 text-blue-900 shadow-inner">
                                <CheckCircle size={64} strokeWidth={1} />
                            </div>
                            <h3 className="text-3xl font-black text-blue-950 mb-3 tracking-tight uppercase">Hardware Secured</h3>
                            <p className="text-blue-400 text-sm mb-10 font-bold tracking-wide uppercase">All systems optimized for secure proctoring.</p>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
                                {['Camera', 'Mic', 'Speakers', 'Network'].map(item => (
                                    <div key={item} className="p-4 bg-white rounded-2xl border-2 border-blue-50 text-[10px] font-black text-blue-900 uppercase tracking-widest flex items-center justify-center gap-3 shadow-sm hover:shadow-md transition-all">
                                        <div className="w-2 h-2 rounded-full bg-green-500" /> {item}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex items-center justify-between">
                    <button
                        disabled={step === 1}
                        onClick={() => setStep(step - 1)}
                        className="text-blue-300 font-black text-[11px] uppercase tracking-widest hover:text-blue-900 disabled:opacity-0 transition-all px-6 py-3"
                    >
                        ← Previous
                    </button>

                    {step > 1 && (
                        <button
                            onClick={handleNext}
                            disabled={
                                (step === 2 && cameraStatus !== 'success') ||
                                (step === 3 && micStatus !== 'success') ||
                                (step === 4 && speakerStatus !== 'success') ||
                                (step === 5 && (!isOnline || netStatus === 'Poor'))
                            }
                            className={`flex items-center gap-3 px-12 py-4 rounded-[1.5rem] text-[11px] font-black uppercase tracking-[0.2em] transition-all shadow-xl ${((step === 2 && cameraStatus === 'success') ||
                                (step === 3 && micStatus === 'success') ||
                                (step === 4 && speakerStatus === 'success') ||
                                (step === 5 && isOnline && netStatus !== 'Poor') ||
                                step === 6)
                                ? 'bg-blue-900 text-white hover:bg-blue-800 shadow-blue-900/20 active:scale-95'
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200 shadow-none'
                                }`}
                        >
                            {step === 6 ? 'Finalize' : 'Continue'}
                            <ChevronRight size={18} />
                        </button>
                    )}
                </div>
            </div>

            <style jsx>{`
        .fade-in {
          animation: fadeIn 0.4s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
        </div>
    );
};

export default DeviceCheck;
