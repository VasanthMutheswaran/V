import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import AdminLayout from '../components/Admin/AdminLayout';
import { adminAPI } from '../services/api';
import { BarChart3, AlertTriangle, User, Award, X, CheckCircle, XCircle, FileText, Phone } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ResultsDashboard() {
  const { assessmentId } = useParams();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSession, setSelectedSession] = useState(null);
  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);

  useEffect(() => {
    adminAPI.getResults(assessmentId)
      .then(r => {
        // Calculate true raw score, violation penalty and final score
        const processed = (r.data || []).map(res => {
          const totalEarned = (res.quizScore || 0) + (res.codingScore || 0);
          const totalMax = (res.quizTotal || 0) + (res.codingTotal || 0);

          const rawScore = totalEarned;
          const violationCount = res.violationCount || 0;

          // Softer penalty: 0.5% per violation (200 violations = 100% loss)
          const penaltyFactor = Math.max(0.05, 1 - (violationCount / 200));
          const finalScoreMarks = totalEarned > 0 ? Math.max(1, Math.round(totalEarned * penaltyFactor)) : 0;

          return { ...res, rawScore, totalMax, violationCount, finalScoreMarks };
        });

        // Sort by finalScoreMarks descending
        const sorted = processed.sort((a, b) => b.finalScoreMarks - a.finalScoreMarks);
        setResults(sorted);
      })
      .catch(() => toast.error('Failed to load results'))
      .finally(() => setLoading(false));
  }, [assessmentId]);

  const showLogs = async (sessionId) => {
    setSelectedSession(sessionId);
    setLogsLoading(true);
    try {
      const { data } = await adminAPI.getProctoringLogs(sessionId);
      setLogs(data || []);
    } catch {
      toast.error('Failed to load proctoring logs');
    } finally {
      setLogsLoading(false);
    }
  };

  const updateVerdict = async (sessionId, verdict) => {
    try {
      const { data } = await adminAPI.updateResultVerdict(sessionId, verdict);
      setResults(prev => prev.map(r => r.sessionId === sessionId ? { ...r, verdict: data.verdict } : r));
      toast.success(verdict === 'SELECTED' ? 'Selection email sent!' : 'Rejection email sent!');
    } catch (error) {
      toast.error('Failed to update verdict');
    }
  };

  const verdictColor = (v) => ({
    SELECTED: 'bg-blue-900 text-white',
    REJECTED: 'bg-slate-50 border border-slate-300 text-slate-400 line-through',
    REVIEW: 'bg-blue-50 border border-blue-200 text-blue-800',
  }[v] || 'bg-slate-50 text-slate-600');

  const severityColor = (s) => ({
    HIGH: 'text-blue-950 font-bold',
    MEDIUM: 'text-blue-700 font-bold',
    LOW: 'text-slate-500 font-bold',
  }[s] || 'text-slate-400 font-bold');

  const getResumeUrl = (path) => {
    if (!path) return null;
    return path.startsWith('http') ? path : `http://localhost:8080${path}`;
  };

  return (
    <AdminLayout title="Assessment Results"
      breadcrumbs={[
        { label: 'Dashboard', path: '/admin' },
        { label: 'Results' }
      ]}>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-900"></div>
        </div>
      ) : results.length === 0 ? (
        <div className="text-center py-20 text-slate-400 bg-white border border-blue-100 rounded-xl">
          <BarChart3 size={48} className="mx-auto mb-4 text-blue-100" />
          <p className="font-medium">No results yet for this assessment</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden">
          <div className="px-6 py-5 border-b border-blue-50 flex items-center justify-between bg-slate-50/50">
            <h2 className="font-bold text-blue-900">{results.length} Candidate(s)</h2>
            <div className="text-sm font-bold text-blue-600 uppercase tracking-wider">
              Avg Final Score: {results.length ? Math.round(results.reduce((a, b) => a + b.finalScoreMarks, 0) / results.length) : 0} Marks
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500 uppercase tracking-widest font-bold border-b border-blue-50">
                <tr>
                  <th className="px-6 py-4 text-left">Candidate Info</th>
                  <th className="px-6 py-4 text-left">Phone</th>
                  <th className="px-6 py-4 text-left">Resume</th>
                  <th className="px-6 py-4 text-left">Quiz</th>
                  <th className="px-6 py-4 text-left">Coding</th>
                  <th className="px-6 py-4 text-left">Final Score</th>
                  <th className="px-6 py-4 text-left">Verdict</th>
                  <th className="px-6 py-4 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-blue-50">
                {results.map(r => (
                  <tr key={r.sessionId} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center">
                          <User size={16} className="text-blue-900" />
                        </div>
                        <div>
                          <p className="font-bold text-blue-900">
                            {r.firstName && r.lastName ? `${r.firstName} ${r.lastName}` : r.candidateName}
                          </p>
                          <p className="text-xs text-slate-400 font-medium italic">{r.candidateEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {r.phone ? (
                        <div className="flex items-center gap-1.5 text-slate-600 font-bold whitespace-nowrap">
                          <Phone size={14} className="text-blue-400" />
                          <span className="text-blue-800 font-black mr-0.5">{r.countryCode || '+91'}</span>
                          {r.phone}
                        </div>
                      ) : (
                        <span className="text-slate-300 italic text-xs">Not provided</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      {r.resumeUrl ? (
                        <a
                          href={getResumeUrl(r.resumeUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1.5 text-blue-600 hover:text-blue-800 font-black uppercase text-[10px] tracking-widest bg-blue-50 px-2.5 py-1.5 rounded-lg border border-blue-100 transition-all hover:scale-105"
                        >
                          <FileText size={14} /> View Resume
                        </a>
                      ) : (
                        <span className="text-slate-300 italic text-xs font-bold uppercase tracking-tighter">No Resume</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-600 font-bold">{r.quizScore}/{r.quizTotal}</td>
                    <td className="px-6 py-4 text-slate-600 font-bold">{r.codingScore}/{r.codingTotal}</td>
                    <td className="px-6 py-4 font-black text-blue-900 text-base">{r.finalScoreMarks} / {r.totalMax}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase ${verdictColor(r.verdict)}`}>
                        {r.verdict || 'PENDING'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <button onClick={() => showLogs(r.sessionId)}
                          className="text-blue-400 hover:text-blue-600 transition-colors text-xs flex items-center gap-1.5 font-bold uppercase tracking-wider">
                          <AlertTriangle size={15} /> Logs
                        </button>

                        {(r.verdict === 'COMPLETED' || r.verdict === 'PENDING' || !r.verdict) && (
                          <>
                            <div className="w-px h-4 bg-blue-50"></div>
                            <button onClick={() => updateVerdict(r.sessionId, 'SELECTED')}
                              className="text-blue-900 border border-transparent hover:text-blue-600 px-1 py-0.5 rounded text-xs flex items-center gap-1 font-bold transition-all uppercase tracking-wider"
                              title="Select for next round & send email">
                              <CheckCircle size={15} /> Select
                            </button>
                            <button onClick={() => updateVerdict(r.sessionId, 'REJECTED')}
                              className="text-slate-400 hover:text-red-500 text-xs flex items-center gap-1 transition-all font-bold uppercase tracking-wider"
                              title="Reject & send email">
                              <XCircle size={15} /> Reject
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Proctoring Logs Modal */}
      {selectedSession && (
        <div className="fixed inset-0 bg-blue-950/40 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[85vh] flex flex-col border border-blue-100 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5 border-b border-blue-50 bg-slate-50">
              <h3 className="font-black text-blue-950 flex items-center gap-2 text-base uppercase tracking-wider">
                <AlertTriangle size={20} className="text-blue-900" /> Proctoring Violations
              </h3>
              <button onClick={() => setSelectedSession(null)} className="text-slate-400 hover:text-blue-900 hover:rotate-90 transition-all">
                <X size={24} />
              </button>
            </div>
            <div className="overflow-y-auto flex-1 p-5 space-y-4">
              {logsLoading ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-9 w-9 border-b-2 border-blue-900"></div>
                </div>
              ) : logs.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Award size={36} className="text-blue-600" />
                  </div>
                  <p className="font-bold text-blue-900 text-lg">No violations detected</p>
                  <p className="text-sm font-medium">Clean exam performance!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {logs.map(log => (
                    <div key={log.id} className="border border-blue-100 rounded-xl p-4 bg-white shadow-sm hover:border-blue-200 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <span className={`font-black text-[11px] uppercase tracking-widest ${severityColor(log.severity)}`}>
                          {log.violationType.replace(/_/g, ' ')}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400">
                          {new Date(log.occurredAt).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-slate-800 text-sm font-bold leading-relaxed">{log.description}</p>
                      <div className="mt-3 flex items-center gap-2">
                        <span className={`text-[10px] px-2 py-0.5 border rounded-lg font-black uppercase tracking-wider ${log.severity === 'HIGH' ? 'bg-blue-950 text-white border-blue-950' :
                          log.severity === 'MEDIUM' ? 'bg-blue-100 text-blue-800 border-blue-200' :
                            'bg-slate-50 text-slate-500 border-slate-200'
                          }`}>{log.severity} SEVERITY</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
