import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examAPI } from '../services/api';
import CodeEditor from '../components/Candidate/CodeEditor';
import ProctoringMonitor from '../components/Common/ProctoringMonitor';
import { Clock, Code, HelpCircle, ChevronLeft, ChevronRight, AlertTriangle, Send, WifiOff, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useConnectivity } from '../hooks/useConnectivity';
import ConnectivityStatus from '../components/Common/ConnectivityStatus';

export default function ExamRoom() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [activeTab, setActiveTab] = useState('coding');
  const [activeCodingIdx, setActiveCodingIdx] = useState(0);
  const [activeQuizIdx, setActiveQuizIdx] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [violations, setViolations] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(true);
  const allQuizAnswered = exam?.quizQuestions?.every(q => quizAnswers[q.id]) ?? true;
  const timerRef = useRef(null);
  const { isOnline, status: netStatus } = useConnectivity();
  const [showConnOverlay, setShowConnOverlay] = useState(false);
  const connTimerRef = useRef(null);

  useEffect(() => {
    // Load exam from session storage (passed from ExamLanding)
    const examData = sessionStorage.getItem('examData');
    if (examData) {
      const data = JSON.parse(examData);
      setExam(data);
      setTimeLeft(data.durationMinutes * 60);

      // Initialize active tab dynamically: Quiz sections first, then Coding
      const quizSections = Object.keys(data.quizQuestions?.reduce((acc, q) => {
        const section = q.sectionName || 'General';
        acc[section] = true;
        return acc;
      }, {}) || {});

      if (quizSections.length > 0) {
        setActiveTab(quizSections[0]);
      } else if (data.codingQuestions?.length > 0) {
        setActiveTab('coding');
      }
    } else {
      toast.error('Session expired');
      navigate('/');
    }
  }, []);

  // Timer
  useEffect(() => {
    if (timeLeft === null) return;
    if (timeLeft <= 0) {
      handleFinalSubmit(true);
      return;
    }
    timerRef.current = setTimeout(() => setTimeLeft(t => t - 1), 1000);
    return () => clearTimeout(timerRef.current);
  }, [timeLeft]);

  // Fullscreen enforcement
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isFull = !!document.fullscreenElement;
      setIsFullscreen(isFull);
      if (!isFull && !submitting) {
        toast.error('FULLSCREEN EXIT DETECTED!');
        examAPI.logViolation({
          sessionId: parseInt(sessionId),
          violationType: 'FULLSCREEN_EXIT',
          severity: 'HIGH',
          description: 'Candidate exited full-screen mode'
        }).catch(err => console.error('Failed to log fullscreen violation:', err));
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [sessionId, submitting]);

  // Sync activeTab with activeQuizIdx
  useEffect(() => {
    // Only auto-sync if we are NOT on the coding tab, to avoid forcefully switching away from coding
    if (activeTab !== 'coding' && exam?.quizQuestions?.[activeQuizIdx]) {
      const q = exam.quizQuestions[activeQuizIdx];
      const section = q.sectionName || 'General';
      if (activeTab !== section) {
        setActiveTab(section);
      }
    }
  }, [activeQuizIdx, exam]);

  // Connectivity monitoring
  useEffect(() => {
    if (!isOnline || netStatus === 'Poor') {
      if (!connTimerRef.current) {
        connTimerRef.current = setTimeout(() => {
          setShowConnOverlay(true);
        }, 5000); // Show overlay after 5 seconds of poor/offline status
      }
    } else {
      if (connTimerRef.current) {
        clearTimeout(connTimerRef.current);
        connTimerRef.current = null;
      }
      setShowConnOverlay(false);
    }
    return () => {
      if (connTimerRef.current) clearTimeout(connTimerRef.current);
    };
  }, [isOnline, netStatus]);

  const enterFullscreen = async () => {
    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch (err) {
      toast.error('Failed to enter full-screen. Please try again.');
    }
  };

  const formatTime = (secs) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return h > 0
      ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
      : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleQuizAnswer = async (questionId, option) => {
    setQuizAnswers(prev => ({ ...prev, [questionId]: option }));
    try {
      await examAPI.submitQuizAnswer({ sessionId: parseInt(sessionId), questionId, selectedOption: option });
    } catch {
      toast.error('Failed to save answer');
    }
  };

  const handleFinalSubmit = async (autoSubmit = false) => {
    if (!autoSubmit && !window.confirm('Are you sure you want to submit the exam?')) return;
    setSubmitting(true);
    try {
      await examAPI.finalSubmit(parseInt(sessionId));
      sessionStorage.removeItem('examData');
      navigate('/exam/complete', { state: { autoSubmit } });
    } catch {
      toast.error('Submission failed. Trying again...');
      setSubmitting(false);
    }
  };

  const handleViolation = useCallback((v) => {
    setViolations(prev => [...prev.slice(-4), v]);
  }, []);

  if (!exam) return (
    <div className="flex items-center justify-center h-screen bg-blue-950">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-white"></div>
    </div>
  );

  const timerWarning = timeLeft < 300; // < 5 minutes
  const timerDanger = timeLeft < 60;

  const getQuizSections = () => {
    if (!exam?.quizQuestions) return {};
    return exam.quizQuestions.reduce((acc, q) => {
      const section = q.sectionName || 'General';
      if (!acc[section]) acc[section] = [];
      acc[section].push(q);
      return acc;
    }, {});
  };

  return (
    <div className="h-screen bg-blue-950 flex flex-col overflow-hidden select-none">
      {/* Top bar */}
      <div className="bg-blue-900 border-b border-blue-800 px-4 py-3 flex items-center gap-4 shadow-lg z-10">
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.5)]"></div>
          <span className="text-white font-black text-sm uppercase tracking-widest">{exam.assessmentTitle}</span>
        </div>

        <div className="flex gap-1 ml-4 overflow-x-auto no-scrollbar">
          {exam.codingQuestions?.length > 0 && (
            <button
              onClick={() => {
                if (allQuizAnswered) {
                  setActiveTab('coding');
                } else {
                  toast.error('Please answer all quiz questions before proceeding to coding!');
                }
              }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all duration-200 whitespace-nowrap font-black uppercase tracking-wider ${activeTab === 'coding' ? 'bg-white text-blue-900 shadow-lg scale-105' :
                allQuizAnswered ? 'text-blue-200 hover:text-white hover:bg-blue-800' : 'text-blue-700 cursor-not-allowed'
                }`}>
              <Code size={16} /> Coding ({exam.codingQuestions.length})
              {!allQuizAnswered && <span className="text-[10px] bg-blue-950 text-blue-400 font-black px-1.5 py-0.5 rounded ml-1.5 border border-blue-800">LOCKED</span>}
            </button>
          )}
          {Object.entries(getQuizSections()).map(([sectionName, questions]) => (
            <button key={sectionName} onClick={() => {
              setActiveTab(sectionName);
              const firstIdx = exam.quizQuestions.indexOf(questions[0]);
              if (firstIdx !== -1) setActiveQuizIdx(firstIdx);
            }}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all duration-200 whitespace-nowrap font-black uppercase tracking-wider ${activeTab === sectionName ? 'bg-white text-blue-900 shadow-lg scale-105' : 'text-blue-200 hover:text-white hover:bg-blue-800'
                }`}>
              <HelpCircle size={16} /> {sectionName} ({questions.length})
            </button>
          ))}
        </div>

        <div className="flex-1" />

        <ConnectivityStatus minimal />

        <div className={`flex items-center gap-2 px-4 py-2 rounded-xl font-mono font-black text-sm border-2 transition-all duration-300 ${timerDanger ? 'bg-red-600 text-white border-red-400 animate-pulse shadow-[0_0_15px_rgba(220,38,38,0.5)]' :
          timerWarning ? 'bg-amber-500 text-white border-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.3)]' :
            'bg-blue-950 text-blue-400 border-blue-800'
          }`}>
          <Clock size={16} className={timerDanger ? 'animate-spin' : ''} />
          {formatTime(timeLeft)}
        </div>

        <button onClick={() => handleFinalSubmit(false)} disabled={submitting}
          className="btn-primary flex items-center gap-2 text-sm disabled:opacity-60">
          <Send size={14} /> {submitting ? 'Submitting...' : 'Submit Exam'}
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {activeTab === 'coding' && exam.codingQuestions?.length > 0 ? (
          <div className="flex-1 flex overflow-hidden">
            {/* Left: Coding Question & Nav */}
            <div className="w-1/3 bg-blue-900/50 backdrop-blur-md border-r border-blue-800 flex flex-col overflow-hidden">
              <div className="px-6 py-6 border-b border-blue-800 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-blue-400 text-[10px] font-black uppercase tracking-widest italic">Coding Tasks</h3>
                  <div className="flex gap-1.5">
                    <button onClick={() => setActiveCodingIdx(Math.max(0, activeCodingIdx - 1))}
                      disabled={activeCodingIdx === 0}
                      className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-950/50 text-blue-300 hover:text-white disabled:opacity-20 border border-blue-800 transition-all"><ChevronLeft size={16} /></button>
                    <button onClick={() => setActiveCodingIdx(Math.min(exam.codingQuestions.length - 1, activeCodingIdx + 1))}
                      disabled={activeCodingIdx === exam.codingQuestions.length - 1}
                      className="w-8 h-8 flex items-center justify-center rounded-lg bg-blue-950/50 text-blue-300 hover:text-white disabled:opacity-20 border border-blue-800 transition-all"><ChevronRight size={16} /></button>
                  </div>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {exam.codingQuestions.map((_, i) => (
                    <button key={i} onClick={() => setActiveCodingIdx(i)}
                      className={`w-10 h-10 rounded-xl text-xs font-black transition-all border ${i === activeCodingIdx ? 'bg-white text-blue-950 shadow-lg scale-110 border-white' : 'bg-blue-950/30 text-blue-500 hover:text-white border-blue-800 hover:bg-blue-800'}`}>
                      {i + 1}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-6">
                <div>
                  <h2 className="text-white font-black text-2xl tracking-tighter mb-4">
                    Q{activeCodingIdx + 1}. {exam.codingQuestions[activeCodingIdx].title}
                  </h2>
                  <p className="text-blue-100/70 leading-relaxed font-medium">
                    {exam.codingQuestions[activeCodingIdx].description}
                  </p>
                </div>

                {exam.codingQuestions[activeCodingIdx].sampleInput && (
                  <div className="space-y-3">
                    <h3 className="text-blue-400 font-black text-[10px] uppercase tracking-widest">Sample Input</h3>
                    <pre className="bg-blue-950/80 border border-blue-800 rounded-2xl p-5 font-mono text-xs text-blue-300 shadow-xl">
                      {exam.codingQuestions[activeCodingIdx].sampleInput}
                    </pre>
                  </div>
                )}

                <div className="pt-6 border-t border-blue-800/50 text-[10px] font-black text-blue-700 uppercase tracking-widest flex items-center gap-4">
                  <span>Marks: {exam.codingQuestions[activeCodingIdx].marks}</span>
                  <span>Limit: {exam.codingQuestions[activeCodingIdx].timeLimitSeconds}s</span>
                </div>
              </div>
            </div>

            <div className="flex-1 flex flex-col min-w-0">
              <CodeEditor
                question={exam.codingQuestions[activeCodingIdx]}
                sessionId={parseInt(sessionId)}
              />
            </div>
          </div>
        ) : activeTab !== 'coding' && exam.quizQuestions?.length > 0 ? (
          <div className="flex-1 bg-blue-950/20 backdrop-blur-sm overflow-hidden flex flex-col">
            {exam.quizQuestions?.[activeQuizIdx] && (() => {
              const q = exam.quizQuestions[activeQuizIdx];
              const selected = quizAnswers[q.id];
              const sectionQuestions = getQuizSections()[q.sectionName || 'General'] || [];
              const localIdx = sectionQuestions.indexOf(q);
              return (
                <div className="flex-1 flex overflow-hidden lg:flex-row flex-col">
                  {/* Left: Question Area & Navigation */}
                  <div className="lg:w-5/12 p-8 lg:p-16 flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-blue-800/50 bg-blue-900/10">
                    <div className="max-w-xl animate-in fade-in slide-in-from-left-5 duration-700 flex-1 flex flex-col justify-center">
                      <div className="flex items-center gap-3 mb-8">
                        <span className="text-blue-500 text-[10px] font-black uppercase tracking-[0.2em] bg-blue-950 px-3 py-1.5 rounded-xl border border-blue-800">{q.sectionName || 'General'}</span>
                        <span className="text-blue-300 text-[10px] font-black uppercase tracking-widest opacity-40">{q.topic || 'Assessment'}</span>
                      </div>

                      <h2 className="text-white text-4xl lg:text-5xl font-black leading-tight tracking-tighter mb-10">
                        <span className="text-blue-800 mr-2 opacity-50 italic">Q{localIdx + 1}.</span>
                        {q.question}
                      </h2>

                      <div className="flex items-center gap-8 mb-16">
                        <div className="flex flex-col">
                          <span className="text-blue-700 text-[9px] font-black uppercase tracking-widest mb-1">Mark Value</span>
                          <span className="text-white font-black text-2xl">+{q.marks}</span>
                        </div>
                        <div className="w-px h-10 bg-blue-800/30" />
                        <div className="flex flex-col">
                          <span className="text-blue-700 text-[9px] font-black uppercase tracking-widest mb-1">Time Goal</span>
                          <span className="text-blue-200 font-bold text-lg">45s</span>
                        </div>
                      </div>

                      {/* Integrated Navigation */}
                      <div className="space-y-4 pt-10 border-t border-blue-800/30">
                        <div className="grid grid-cols-5 gap-2.5">
                          {sectionQuestions.map((sq, i) => {
                            const globalIdx = exam.quizQuestions.indexOf(sq);
                            const isSelected = globalIdx === activeQuizIdx;
                            const isAnswered = !!quizAnswers[sq.id];
                            return (
                              <button key={globalIdx} onClick={() => setActiveQuizIdx(globalIdx)}
                                className={`aspect-square flex items-center justify-center rounded-2xl text-sm font-black transition-all duration-300 border ${isSelected ? 'bg-white text-blue-950 shadow-[0_10px_30px_rgba(255,255,255,0.2)] scale-110 border-white' :
                                  isAnswered ? 'bg-blue-800 text-white border-blue-700 hover:bg-blue-700' :
                                    'bg-blue-950/50 text-blue-700 border-blue-800/50 hover:border-blue-600 hover:text-blue-100'
                                  }`}>
                                {i + 1}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right: Options Area */}
                  <div className="lg:w-7/12 p-8 lg:p-20 overflow-y-auto bg-blue-950/20 relative">
                    <div className="max-w-2xl mx-auto space-y-5 animate-in fade-in slide-in-from-right-8 duration-700 h-full flex flex-col justify-center">
                      {['A', 'B', 'C', 'D'].map(opt => (
                        <button key={opt} onClick={() => handleQuizAnswer(q.id, opt)}
                          className={`w-full text-left px-10 py-6 rounded-3xl border-2 transition-all duration-300 group relative overflow-hidden ${selected === opt
                            ? 'border-white bg-white text-blue-950 shadow-[0_20px_50px_rgba(255,255,255,0.1)] scale-[1.03]'
                            : 'border-blue-900/40 bg-blue-950/20 hover:border-blue-500 text-blue-100/50 hover:text-white hover:bg-blue-900/40 hover:translate-x-2'
                            }`}>
                          <div className="flex items-center gap-8">
                            <span className={`flex items-center justify-center w-12 h-12 rounded-2xl font-black text-lg transition-all duration-500 ${selected === opt ? 'bg-blue-900 text-white rotate-12 scale-110' : 'bg-blue-950 text-blue-800 border-2 border-blue-900/50 group-hover:bg-blue-800 group-hover:text-white group-hover:rotate-6'}`}>
                              {opt}
                            </span>
                            <span className="font-extrabold tracking-tight text-xl leading-snug">{q[`option${opt}`]}</span>
                          </div>
                        </button>
                      ))}

                      <div className="flex justify-between items-center mt-12 pt-8">
                        <button onClick={() => setActiveQuizIdx(Math.max(0, activeQuizIdx - 1))}
                          disabled={activeQuizIdx === 0}
                          className="flex items-center gap-3 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest text-white bg-blue-900/50 border border-blue-800 hover:bg-blue-800 hover:translate-x-[-4px] disabled:opacity-5 transition-all">
                          <ChevronLeft size={18} /> Prev
                        </button>

                        <button onClick={() => setActiveQuizIdx(Math.min((exam.quizQuestions?.length || 1) - 1, activeQuizIdx + 1))}
                          disabled={activeQuizIdx === (exam.quizQuestions?.length || 1) - 1}
                          className="flex items-center gap-3 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest text-white bg-blue-900/50 border border-blue-800 hover:bg-blue-800 hover:translate-x-[4px] disabled:opacity-5 transition-all">
                          Next <ChevronRight size={18} />
                        </button>
                      </div>

                      {allQuizAnswered && activeTab !== 'coding' && exam.codingQuestions?.length > 0 && (
                        <div className="mt-16 p-10 bg-gradient-to-br from-blue-700 to-blue-900 border border-white/10 rounded-[2.5rem] text-center shadow-3xl animate-in zoom-in-95 duration-700">
                          <p className="text-white text-sm font-black mb-6 tracking-[0.3em] uppercase">Security Check Cleared</p>
                          <h4 className="text-white text-3xl font-black mb-8 leading-tight">Quiz section finished.<br />Coding environment is ready.</h4>
                          <button
                            onClick={() => setActiveTab('coding')}
                            className="bg-white hover:bg-blue-50 text-blue-900 px-12 py-5 rounded-2xl font-black uppercase tracking-[0.2em] flex items-center justify-center gap-4 mx-auto transition-all shadow-white/5 shadow-2xl active:scale-95"
                          >
                            <Code size={20} /> Launch Code Terminal
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        ) : activeTab === 'coding' && (!exam.codingQuestions || exam.codingQuestions.length === 0) ? (
          <div className="flex-1 flex flex-col items-center justify-center bg-blue-950 text-blue-800">
            <AlertTriangle size={64} className="mx-auto mb-4 opacity-10" />
            <p className="font-black uppercase tracking-widest text-sm">No coding questions available.</p>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center bg-blue-950 text-blue-800">
            <HelpCircle size={64} className="mx-auto mb-4 opacity-10" />
            <p className="font-black uppercase tracking-widest text-sm">Select a question from the navigation panel.</p>
          </div>
        )}

        {/* Proctoring sidebar - Slimmer & Sleeker */}
        <div className="w-80 bg-blue-900/90 backdrop-blur-3xl border-l border-blue-800 flex flex-col p-6 gap-6 shadow-2xl z-20">
          <ProctoringMonitor sessionId={parseInt(sessionId)} onViolation={handleViolation} />

          {/* Recent violations */}
          {violations.length > 0 && (
            <div className="animate-in slide-in-from-right-10 duration-500">
              <p className="text-blue-500 text-[9px] font-black uppercase tracking-[0.2em] mb-4">Security Registry</p>
              <div className="space-y-3">
                {violations.slice(-3).map((v, i) => (
                  <div key={i} className="flex items-start gap-4 bg-red-950/40 border border-red-900/30 rounded-2xl p-4 shadow-xl">
                    <div className="w-2 h-2 rounded-full bg-red-500 mt-1.5 shadow-[0_0_10px_#ef4444]" />
                    <p className="text-red-200 text-xs font-bold leading-tight uppercase tracking-tight italic">{v.type.replace(/_/g, ' ')}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Progress summary */}
          <div className="mt-auto bg-blue-950/60 border border-blue-800/50 rounded-[2rem] p-6 text-[11px] text-blue-400 space-y-4 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-20 h-20 bg-blue-500/5 rounded-full -mr-10 -mt-10 blur-xl" />
            <p className="text-white font-black uppercase tracking-[0.2em] text-[9px] mb-2">Live Progress</p>
            <div className="flex justify-between items-center bg-blue-900/40 p-3 rounded-xl border border-blue-800/50">
              <span className="font-black uppercase text-[10px]">Quiz Units</span>
              <span className="text-white font-black tabular-nums">{Object.keys(quizAnswers).length} / {exam.quizQuestions?.length || 0}</span>
            </div>
            <div className="flex justify-between items-center bg-blue-900/40 p-3 rounded-xl border border-blue-800/50">
              <span className="font-black uppercase text-[10px]">Code Units</span>
              <span className="text-white font-black tabular-nums">1 Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Warning Overlay */}
      {!isFullscreen && (
        <div className="fixed inset-0 z-[9999] bg-blue-950/95 backdrop-blur-xl flex items-center justify-center p-6 text-center">
          <div className="max-w-md w-full space-y-8 animate-in fade-in zoom-in duration-500">
            <div className="w-24 h-24 bg-red-950/50 rounded-full flex items-center justify-center mx-auto border-4 border-red-500/30 shadow-[0_0_50px_rgba(239,68,68,0.2)]">
              <AlertTriangle size={48} className="text-red-500 animate-bounce" />
            </div>

            <div className="space-y-3">
              <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Security Alert</h2>
              <p className="text-blue-200 text-sm leading-relaxed font-bold">
                Exiting full-screen is a serious proctoring violation.
                Your activity has been flagged. Return to full-screen mode immediately to prevent automatic disqualification.
              </p>
            </div>

            <button
              onClick={enterFullscreen}
              className="w-full py-5 bg-white hover:bg-blue-50 text-blue-950 text-lg font-black uppercase tracking-widest rounded-2xl transition-all shadow-2xl active:scale-95 flex items-center justify-center gap-3"
            >
              Resume Examination
            </button>

            <p className="text-[10px] font-black uppercase tracking-widest text-blue-600">
              Log Ref: {sessionId} • Violation strictly recorded
            </p>
          </div>
        </div>
      )}

      {/* Connectivity Warning Overlay */}
      {showConnOverlay && (
        <div className="fixed inset-0 z-[10000] bg-blue-950/95 backdrop-blur-2xl flex items-center justify-center p-6 text-center">
          <div className="max-w-md w-full space-y-8 animate-in fade-in zoom-in duration-500">
            <div className="w-24 h-24 bg-amber-950/50 rounded-[2rem] flex items-center justify-center mx-auto border-4 border-amber-500/30 shadow-[0_0_60px_rgba(245,158,11,0.2)]">
              <WifiOff size={48} className="text-amber-500 animate-pulse" />
            </div>

            <div className="space-y-3">
              <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Connection Lost</h2>
              <p className="text-blue-200 text-sm leading-relaxed font-bold">
                Your internet connection has become unstable.
                Exam activity is paused to prevent data loss.
                Please stabilize your connection to resume the session.
              </p>
            </div>

            <div className="bg-blue-900/50 border border-blue-800 rounded-2xl p-6">
              <div className="flex items-center justify-center gap-4">
                <div className="w-3 h-3 rounded-full bg-red-500 animate-ping" />
                <span className="text-xs font-black text-white uppercase tracking-[0.2em]">Retrying secure link...</span>
              </div>
            </div>

            <p className="text-[10px] font-black uppercase tracking-widest text-blue-600">
              System will auto-resume upon reconnection
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
