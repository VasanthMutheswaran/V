import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import AdminLayout from '../components/Admin/AdminLayout';
import { adminAPI } from '../services/api';
import { BarChart3, AlertTriangle, User, Award, X, CheckCircle, XCircle } from 'lucide-react';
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
          // Also ensure at least a tiny bit (5%) of their earned marks remain to keep it "positive"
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
    SELECTED: 'bg-green-100 text-green-700',
    REJECTED: 'bg-red-100 text-red-700',
    REVIEW: 'bg-yellow-100 text-yellow-700',
  }[v] || 'bg-gray-100 text-gray-600');

  const severityColor = (s) => ({
    HIGH: 'text-red-500',
    MEDIUM: 'text-yellow-500',
    LOW: 'text-blue-400',
  }[s] || 'text-gray-400');

  return (
    <AdminLayout title="Assessment Results"
      breadcrumbs={[
        { label: 'Dashboard', path: '/admin' },
        { label: 'Results' }
      ]}>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
        </div>
      ) : results.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <BarChart3 size={48} className="mx-auto mb-3 text-gray-300" />
          <p>No results yet for this assessment</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">{results.length} Candidate(s)</h2>
            <div className="text-sm text-gray-500">
              Avg Final Score: {results.length ? Math.round(results.reduce((a, b) => a + b.finalScoreMarks, 0) / results.length) : 0} Marks
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
                <tr>
                  <th className="px-6 py-3 text-left">Candidate</th>
                  <th className="px-6 py-3 text-left">Quiz</th>
                  <th className="px-6 py-3 text-left">Coding</th>
                  <th className="px-6 py-3 text-left">Raw Total</th>
                  <th className="px-6 py-3 text-left">Violations</th>
                  <th className="px-6 py-3 text-left">Base Final</th>
                  <th className="px-6 py-3 text-left">Verdict</th>
                  <th className="px-6 py-3 text-left">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {results.map(r => (
                  <tr key={r.sessionId} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                          <User size={14} className="text-indigo-500" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-800">{r.candidateName}</p>
                          <p className="text-xs text-gray-400">{r.candidateEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{r.quizScore}/{r.quizTotal}</td>
                    <td className="px-6 py-4 text-gray-600">{r.codingScore}/{r.codingTotal}</td>
                    <td className="px-6 py-4 text-gray-800">{r.rawScore} / {r.totalMax}</td>
                    <td className="px-6 py-4">
                      <span className={`font-medium ${r.violationCount > 5 ? 'text-red-500' : r.violationCount > 0 ? 'text-yellow-500' : 'text-green-500'}`}>
                        {r.violationCount}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-bold text-indigo-700">{r.finalScoreMarks} / {r.totalMax}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${verdictColor(r.verdict)}`}>
                        {r.verdict || 'PENDING'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <button onClick={() => showLogs(r.sessionId)}
                          className="text-indigo-600 hover:text-indigo-800 text-xs flex items-center gap-1">
                          <AlertTriangle size={14} /> Logs
                        </button>

                        {(r.verdict === 'COMPLETED' || r.verdict === 'PENDING' || !r.verdict) && (
                          <>
                            <div className="w-px h-4 bg-gray-200"></div>
                            <button onClick={() => updateVerdict(r.sessionId, 'SELECTED')}
                              className="text-green-600 hover:text-green-800 text-xs flex items-center gap-1 transition-colors"
                              title="Select for next round & send email">
                              <CheckCircle size={14} /> Select
                            </button>
                            <button onClick={() => updateVerdict(r.sessionId, 'REJECTED')}
                              className="text-red-600 hover:text-red-800 text-xs flex items-center gap-1 transition-colors"
                              title="Reject & send email">
                              <XCircle size={14} /> Reject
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b">
              <h3 className="font-semibold text-gray-800 flex items-center gap-2">
                <AlertTriangle size={18} className="text-orange-500" /> Proctoring Violations
              </h3>
              <button onClick={() => setSelectedSession(null)} className="text-gray-400 hover:text-gray-600">
                <X size={20} />
              </button>
            </div>
            <div className="overflow-y-auto flex-1 p-4">
              {logsLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                </div>
              ) : logs.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <Award size={40} className="mx-auto mb-2 text-green-300" />
                  <p>No violations detected — Clean exam!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {logs.map(log => (
                    <div key={log.id} className="border rounded-lg p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className={`font-medium text-sm ${severityColor(log.severity)}`}>
                          {log.violationType.replace(/_/g, ' ')}
                        </span>
                        <span className="text-xs text-gray-400">
                          {new Date(log.occurredAt).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm">{log.description}</p>
                      <span className={`text-xs px-2 py-0.5 rounded mt-1 inline-block ${log.severity === 'HIGH' ? 'bg-red-100 text-red-600' :
                        log.severity === 'MEDIUM' ? 'bg-yellow-100 text-yellow-600' :
                          'bg-blue-100 text-blue-600'
                        }`}>{log.severity}</span>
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
