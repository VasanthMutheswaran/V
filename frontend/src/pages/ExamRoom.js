import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { examAPI } from '../services/api';
import CodeEditor from '../components/Candidate/CodeEditor';
import ProctoringMonitor from '../components/Common/ProctoringMonitor';
import { Clock, Code, HelpCircle, ChevronLeft, ChevronRight, AlertTriangle, Send } from 'lucide-react';
import toast from 'react-hot-toast';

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
    <div className="flex items-center justify-center h-screen bg-gray-900">
      <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"></div>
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
    <div className="h-screen bg-gray-950 flex flex-col overflow-hidden select-none">
      {/* Top bar */}
      <div className="bg-gray-900 border-b border-gray-800 px-4 py-2 flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
          <span className="text-white font-semibold text-sm">{exam.assessmentTitle}</span>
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
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm transition-colors whitespace-nowrap ${activeTab === 'coding' ? 'bg-indigo-600 text-white' :
                allQuizAnswered ? 'text-gray-400 hover:text-white' : 'text-gray-600 cursor-not-allowed'
                }`}>
              <Code size={14} /> Coding ({exam.codingQuestions.length})
              {!allQuizAnswered && <span className="text-[10px] bg-gray-800 px-1 rounded ml-1">LOCKED</span>}
            </button>
          )}
          {Object.entries(getQuizSections()).map(([sectionName, questions]) => (
            <button key={sectionName} onClick={() => {
              setActiveTab(sectionName);
              const firstIdx = exam.quizQuestions.indexOf(questions[0]);
              if (firstIdx !== -1) setActiveQuizIdx(firstIdx);
            }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm transition-colors whitespace-nowrap ${activeTab === sectionName ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
                }`}>
              <HelpCircle size={14} /> {sectionName} ({questions.length})
            </button>
          ))}
        </div>

        <div className="flex-1" />

        {/* Timer */}
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg font-mono font-bold text-sm ${timerDanger ? 'bg-red-600 text-white animate-pulse' :
          timerWarning ? 'bg-yellow-600 text-white' :
            'bg-gray-800 text-white'
          }`}>
          <Clock size={14} />
          {formatTime(timeLeft)}
        </div>

        <button onClick={() => handleFinalSubmit(false)} disabled={submitting}
          className="btn-primary flex items-center gap-2 text-sm disabled:opacity-60">
          <Send size={14} /> {submitting ? 'Submitting...' : 'Submit Exam'}
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left panel - Question */}
        <div className="w-[380px] bg-gray-900 border-r border-gray-800 flex flex-col overflow-hidden">

          {activeTab === 'coding' && exam.codingQuestions?.length > 0 && (
            <>
              {/* Question nav */}
              <div className="px-4 py-3 border-b border-gray-800 flex items-center gap-2">
                <button onClick={() => setActiveCodingIdx(Math.max(0, activeCodingIdx - 1))}
                  disabled={activeCodingIdx === 0}
                  className="text-gray-400 hover:text-white disabled:opacity-30"><ChevronLeft size={18} /></button>
                <div className="flex gap-1.5 flex-wrap flex-1">
                  {exam.codingQuestions.map((_, i) => (
                    <button key={i} onClick={() => setActiveCodingIdx(i)}
                      className={`w-7 h-7 rounded text-xs font-medium ${i === activeCodingIdx ? 'bg-indigo-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}>
                      {i + 1}
                    </button>
                  ))}
                </div>
                <button onClick={() => setActiveCodingIdx(Math.min(exam.codingQuestions.length - 1, activeCodingIdx + 1))}
                  disabled={activeCodingIdx === exam.codingQuestions.length - 1}
                  className="text-gray-400 hover:text-white disabled:opacity-30"><ChevronRight size={18} /></button>
              </div>

              {/* Question content */}
              <div className="flex-1 overflow-y-auto p-4 text-sm text-gray-300 space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-white font-semibold text-base">
                      Q{activeCodingIdx + 1}. {exam.codingQuestions[activeCodingIdx].title}
                    </h2>
                    <span className={`text-xs px-2 py-0.5 rounded ${exam.codingQuestions[activeCodingIdx].difficulty === 'EASY' ? 'bg-green-900 text-green-300' :
                      exam.codingQuestions[activeCodingIdx].difficulty === 'HARD' ? 'bg-red-900 text-red-300' :
                        'bg-yellow-900 text-yellow-300'
                      }`}>{exam.codingQuestions[activeCodingIdx].difficulty}</span>
                  </div>
                  <p className="text-gray-400 leading-relaxed whitespace-pre-wrap">
                    {exam.codingQuestions[activeCodingIdx].description}
                  </p>
                </div>

                {exam.codingQuestions[activeCodingIdx].sampleInput && (
                  <div>
                    <h3 className="text-gray-300 font-medium mb-1">Sample Input</h3>
                    <pre className="bg-gray-800 rounded p-3 font-mono text-xs text-green-300">
                      {exam.codingQuestions[activeCodingIdx].sampleInput}
                    </pre>
                  </div>
                )}
                {exam.codingQuestions[activeCodingIdx].sampleOutput && (
                  <div>
                    <h3 className="text-gray-300 font-medium mb-1">Sample Output</h3>
                    <pre className="bg-gray-800 rounded p-3 font-mono text-xs text-blue-300">
                      {exam.codingQuestions[activeCodingIdx].sampleOutput}
                    </pre>
                  </div>
                )}

                <div className="text-gray-500 text-xs">
                  Marks: {exam.codingQuestions[activeCodingIdx].marks} •
                  Time: {exam.codingQuestions[activeCodingIdx].timeLimitSeconds}s •
                  Memory: {exam.codingQuestions[activeCodingIdx].memoryLimitMb}MB
                </div>
              </div>
            </>
          )}

          {activeTab !== 'coding' && (
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              <div>
                <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider mb-4 border-b border-gray-800 pb-2">{activeTab} Navigation</h3>
                <div className="grid grid-cols-4 gap-2">
                  {(getQuizSections()[activeTab] || []).map((q, i) => {
                    const globalIdx = exam.quizQuestions.indexOf(q);
                    const isSelected = globalIdx === activeQuizIdx;
                    const isAnswered = !!quizAnswers[q.id];
                    return (
                      <button key={globalIdx} onClick={() => setActiveQuizIdx(globalIdx)}
                        className={`aspect-square flex items-center justify-center rounded-lg text-sm font-medium transition-all ${isSelected ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50 ring-2 ring-indigo-400 ring-offset-2 ring-offset-gray-900' :
                          isAnswered ? 'bg-green-700 text-white hover:bg-green-600 shadow-md shadow-green-900/20' :
                            'bg-gray-800 text-gray-300 hover:bg-gray-700 border border-gray-700 hover:border-gray-500'
                          }`}>
                        {i + 1}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right panel - Code Editor or Proctoring */}
        <div className="flex-1 flex overflow-hidden">
          {activeTab === 'coding' && exam.codingQuestions?.length > 0 ? (
            <CodeEditor
              question={exam.codingQuestions[activeCodingIdx]}
              sessionId={parseInt(sessionId)}
            />
          ) : activeTab !== 'coding' && exam.quizQuestions?.length > 0 ? (
            <div className="flex-1 bg-gray-950 overflow-y-auto p-8 lg:p-16 flex flex-col">
              {exam.quizQuestions?.[activeQuizIdx] && (() => {
                const q = exam.quizQuestions[activeQuizIdx];
                const selected = quizAnswers[q.id];
                const sectionQuestions = getQuizSections()[q.sectionName || 'General'] || [];
                const localIdx = sectionQuestions.indexOf(q);
                return (
                  <div className="max-w-4xl w-full mx-auto animate-in fade-in duration-300 block">
                    <div className="mb-8">
                      <span className="text-indigo-400 text-sm font-bold uppercase tracking-wider">{q.sectionName || 'General'}</span>
                      <h2 className="text-white text-2xl font-medium mt-2 leading-relaxed">
                        <span className="text-gray-500 mr-3">Q{localIdx + 1}.</span>
                        {q.question}
                      </h2>
                    </div>

                    <div className="space-y-4">
                      {['A', 'B', 'C', 'D'].map(opt => (
                        <button key={opt} onClick={() => handleQuizAnswer(q.id, opt)}
                          className={`w-full text-left px-6 py-5 rounded-xl text-lg border-2 transition-all group ${selected === opt
                            ? 'border-indigo-500 bg-indigo-900/40 text-white shadow-lg shadow-indigo-900/20'
                            : 'border-gray-800 bg-gray-900 hover:border-gray-600 text-gray-300 hover:bg-gray-800'
                            }`}>
                          <div className="flex items-center gap-4">
                            <span className={`flex items-center justify-center w-8 h-8 rounded-lg font-bold text-sm ${selected === opt ? 'bg-indigo-600 text-white' : 'bg-gray-800 text-gray-400 group-hover:bg-gray-700'}`}>
                              {opt}
                            </span>
                            <span>{q[`option${opt}`]}</span>
                          </div>
                        </button>
                      ))}
                    </div>

                    <div className="flex justify-between items-center mt-12 pt-8 border-t border-gray-800">
                      <button onClick={() => setActiveQuizIdx(Math.max(0, activeQuizIdx - 1))}
                        disabled={activeQuizIdx === 0}
                        className="px-6 py-3 rounded-lg text-sm font-medium text-white bg-gray-800 hover:bg-gray-700 disabled:opacity-30 flex items-center gap-2 transition-colors">
                        <ChevronLeft size={18} /> Previous
                      </button>

                      {q.topic && <span className="text-gray-500 text-sm hidden sm:inline-block">{q.topic} • {q.marks} Mark(s)</span>}

                      <button onClick={() => setActiveQuizIdx(Math.min((exam.quizQuestions?.length || 1) - 1, activeQuizIdx + 1))}
                        disabled={activeQuizIdx === (exam.quizQuestions?.length || 1) - 1}
                        className="px-6 py-3 rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-30 flex items-center gap-2 transition-colors shadow-lg shadow-indigo-900/20">
                        Next <ChevronRight size={18} />
                      </button>
                    </div>

                    {allQuizAnswered && activeTab !== 'coding' && (
                      <div className="mt-8 p-6 bg-green-900/20 border border-green-500/30 rounded-xl text-center animate-in slide-in-from-bottom duration-500">
                        <p className="text-green-400 font-medium mb-3">All quiz questions answered! Reach for the stars.</p>
                        <button
                          onClick={() => setActiveTab('coding')}
                          className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg font-bold shadow-lg shadow-green-900/40 flex items-center gap-2 mx-auto transition-all hover:scale-105"
                        >
                          <Code size={18} /> Proceed to Coding Section
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          ) : activeTab === 'coding' && (!exam.codingQuestions || exam.codingQuestions.length === 0) ? (
            <div className="flex-1 flex flex-col items-center justify-center bg-gray-950 text-gray-500">
              <AlertTriangle size={48} className="mx-auto mb-3 opacity-20" />
              <p>No coding questions available.</p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center bg-gray-950 text-gray-500">
              <HelpCircle size={48} className="mx-auto mb-3 opacity-20" />
              <p>Select a question from the left panel.</p>
            </div>
          )}

          {/* Proctoring sidebar */}
          <div className="w-56 bg-gray-900 border-l border-gray-800 flex flex-col p-3 gap-3">
            <ProctoringMonitor sessionId={parseInt(sessionId)} onViolation={handleViolation} />

            {/* Recent violations */}
            {violations.length > 0 && (
              <div>
                <p className="text-gray-500 text-xs font-medium mb-2">RECENT ALERTS</p>
                <div className="space-y-1.5">
                  {violations.slice(-3).map((v, i) => (
                    <div key={i} className="flex items-start gap-1.5 bg-red-950 rounded p-2">
                      <AlertTriangle size={10} className="text-red-400 mt-0.5 flex-shrink-0" />
                      <p className="text-red-300 text-xs">{v.type.replace(/_/g, ' ')}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Progress summary */}
            <div className="bg-gray-800 rounded-lg p-3 text-xs text-gray-400 space-y-1.5">
              <p className="text-gray-300 font-medium text-xs">Progress</p>
              <div className="flex justify-between">
                <span>Quiz answered</span>
                <span className="text-white">{Object.keys(quizAnswers).length}/{exam.quizQuestions?.length || 0}</span>
              </div>
              <div className="flex justify-between">
                <span>Coding Qs</span>
                <span className="text-white">{exam.codingQuestions?.length || 0}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Warning Overlay */}
      {!isFullscreen && (
        <div className="fixed inset-0 z-[9999] bg-gray-950/95 backdrop-blur-md flex items-center justify-center p-6 text-center">
          <div className="max-w-md w-full space-y-6 animate-in fade-in zoom-in duration-300">
            <div className="w-20 h-20 bg-red-900/30 rounded-full flex items-center justify-center mx-auto border-2 border-red-500/50">
              <AlertTriangle size={40} className="text-red-500 animate-pulse" />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-white uppercase tracking-tight">Fullscreen Required</h2>
              <p className="text-gray-400 text-sm leading-relaxed">
                Exiting full-screen is considered a proctoring violation.
                This incident has been logged. Please return to full-screen mode immediately to continue your exam.
              </p>
            </div>

            <button
              onClick={enterFullscreen}
              className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              Re-enter Full Screen
            </button>

            <p className="text-xs text-gray-600">
              Session ID: {sessionId} • Violation recorded
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
