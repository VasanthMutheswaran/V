import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminLayout from '../components/Admin/AdminLayout';
import { adminAPI } from '../services/api';
import { FileText, Users, CheckCircle, Clock, Plus, BarChart3, Eye, TrendingUp, Trash2, Activity, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

const STAT_CONFIGS = [
  { label: 'Total Assessments', key: 'total', icon: FileText, gradient: '#1e3a8a', shadow: 'rgba(30,58,138,0.1)', delay: 'fade-in-up-1' },
  { label: 'Active Now', key: 'active', icon: Zap, gradient: '#2563eb', shadow: 'rgba(37,99,235,0.1)', delay: 'fade-in-up-2' },
  { label: 'Live Candidates', key: 'live', icon: Activity, gradient: '#3b82f6', shadow: 'rgba(59,130,246,0.1)', delay: 'fade-in-up-3' },
  { label: 'Total Candidates', key: 'cands', icon: Users, gradient: '#60a5fa', shadow: 'rgba(96,165,250,0.1)', delay: 'fade-in-up-4' },
];

function StatCard({ config, value }) {
  const Icon = config.icon;
  return (
    <div className={`stat-card ${config.delay}`} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
      <div style={{
        width: '52px', height: '52px', borderRadius: '14px', flexShrink: 0,
        background: config.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: `0 4px 15px ${config.shadow}`
      }}>
        <Icon size={22} color="white" />
      </div>
      <div>
        <p style={{ margin: 0, fontSize: '0.8rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{config.label}</p>
        <p style={{ margin: 0, fontSize: '1.9rem', fontWeight: 800, color: '#1e3a8a', lineHeight: 1.1 }}>{value}</p>
      </div>
    </div>
  );
}

const statusStyles = {
  ACTIVE: { background: '#eff6ff', color: '#1e40af', border: '1px solid #bfdbfe' },
  DRAFT: { background: '#f8fafc', color: '#64748b', border: '1px solid #e2e8f0', borderStyle: 'dashed' },
  CLOSED: { background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1' },
};

export default function AdminDashboard() {
  const [assessments, setAssessments] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchDashboardData = () => {
    setLoading(true);
    Promise.all([adminAPI.getAssessments(), adminAPI.getCandidates()])
      .then(([aRes, cRes]) => {
        setAssessments(aRes.data || []);
        setCandidates(cRes.data || []);
      })
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleDelete = async (id, title) => {
    if (window.confirm(`Are you sure you want to delete "${title}"? This action cannot be undone.`)) {
      try {
        await adminAPI.deleteAssessment(id);
        toast.success('Assessment deleted');
        fetchDashboardData();
      } catch (err) {
        toast.error('Failed to delete assessment');
      }
    }
  };

  const activeAssessments = assessments.filter(a => a.status === 'ACTIVE').length;
  const activeCandidates = candidates.filter(c => c.status === 'IN_PROGRESS').length;

  const statValues = {
    total: assessments.length,
    active: activeAssessments,
    live: activeCandidates,
    cands: candidates.length,
  };
  return (
    <AdminLayout title="Dashboard" breadcrumbs={[{ label: 'Dashboard' }]}>
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem 0' }}>
          <div style={{ width: '44px', height: '44px', border: '3px solid #e2e8f0', borderTopColor: '#1e3a8a', borderRadius: '50%', animation: 'spin 0.85s linear infinite' }} />
          <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
        </div>
      ) : (
        <>
          {/* Stat Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
            {STAT_CONFIGS.map(cfg => (
              <StatCard key={cfg.key} config={cfg} value={statValues[cfg.key]} />
            ))}
          </div>

          {/* Quick Actions */}
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate('/admin/assessments/create')}
              className="btn-primary"
              style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
            >
              <Plus size={16} /> Create Assessment
            </button>
            <Link
              to="/admin/candidates"
              className="btn-secondary"
              style={{ display: 'flex', alignItems: 'center', gap: '6px', textDecoration: 'none' }}
            >
              <Users size={16} /> Manage Candidates
            </Link>
          </div>

          {/* Live Activity */}
          <div style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3b82f6', animation: 'pulse 1.5s infinite' }} />
              <h2 style={{ margin: 0, fontWeight: 700, color: '#1e3a8a', fontSize: '1.05rem' }}>Live Candidate Activity</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '11rem' }}>
              {candidates.filter(c => c.status === 'IN_PROGRESS').length === 0 ? (
                <div style={{ padding: '2rem', background: '#f8fafc', borderRadius: '1rem', border: '1px dashed #e2e8f0', color: '#94a3b8', fontSize: '0.88rem', textAlign: 'center' }}>
                  No candidates currently in a test.
                </div>
              ) : (
                candidates.filter(c => c.status === 'IN_PROGRESS').map(c => (
                  <div key={c.id} style={{ background: 'white', padding: '1.1rem', borderRadius: '1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '14px' }}>
                    <div style={{ width: '42px', height: '42px', borderRadius: '50%', background: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1e40af' }}>
                      <Activity size={19} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: 0, fontWeight: 700, fontSize: '0.95rem', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.name}</p>
                      <p style={{ margin: 0, fontSize: '0.78rem', color: '#64748b' }}>Testing in progress...</p>
                    </div>
                    <div style={{ padding: '4px 10px', borderRadius: '6px', background: '#dcfce7', color: '#15803d', fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.03em' }}>LIVE</div>
                  </div>
                ))
              )}
            </div>
          </div>
          <style>{`@keyframes pulse{0%{opacity:1}50%{opacity:0.4}100%{opacity:1}}`}</style>

          {/* Assessments Table */}
          <div style={{ background: 'white', borderRadius: '1rem', boxShadow: '0 4px 25px rgba(30,58,138,0.04)', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
            <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: '#f8fafc' }}>
              <h2 style={{ margin: 0, fontWeight: 700, color: '#1e3a8a', fontSize: '1.05rem' }}>All Assessments</h2>
              <button
                onClick={() => navigate('/admin/assessments/create')}
                style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', fontSize: '0.87rem', fontWeight: 700 }}
              >
                <Plus size={15} /> New
              </button>
            </div>

            {assessments.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '5rem 1rem' }}>
                <div style={{ width: '70px', height: '70px', background: '#eff6ff', borderRadius: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem' }}>
                  <FileText size={32} color="#3b82f6" />
                </div>
                <p style={{ color: '#64748b', marginBottom: '1.5rem', fontSize: '0.95rem' }}>No assessments yet. Create your first one!</p>
                <button onClick={() => navigate('/admin/assessments/create')} className="btn-primary">
                  Create Assessment
                </button>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f8fafc' }}>
                      {['Title', 'Duration', 'Questions', 'Status', 'Actions'].map(h => (
                        <th key={h} style={{ padding: '0.875rem 1.5rem', textAlign: 'left', fontSize: '0.74rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {assessments.map((a, i) => (
                      <tr
                        key={a.id}
                        style={{
                          borderTop: '1px solid #f9fafb',
                          transition: 'background 0.15s',
                          animationDelay: `${i * 0.04}s`
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = '#fafbff'}
                        onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                      >
                        <td style={{ padding: '1.1rem 1.5rem', fontWeight: 700, color: '#1e3a8a', fontSize: '0.95rem' }}>{a.title}</td>
                        <td style={{ padding: '1.1rem 1.5rem', color: '#64748b', fontSize: '0.9rem' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <Clock size={14} color="#3b82f6" /> {a.durationMinutes} min
                          </div>
                        </td>
                        <td style={{ padding: '1.1rem 1.5rem', color: '#64748b', fontSize: '0.9rem' }}>
                          {(a.totalCodingQuestions || 0) + (a.totalQuizQuestions || 0)} total
                        </td>
                        <td style={{ padding: '1rem 1.5rem' }}>
                          <span style={{
                            padding: '3px 10px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 600,
                            ...(statusStyles[a.status] || statusStyles.CLOSED)
                          }}>
                            {a.status}
                          </span>
                        </td>
                        <td style={{ padding: '1.1rem 1.5rem' }}>
                          <div style={{ display: 'flex', gap: '1.25rem' }}>
                            <Link to={`/admin/assessments/${a.id}`} style={{ color: '#1e40af', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.86rem', fontWeight: 700, textDecoration: 'none' }} className="hover:text-blue-600 hover:underline" >
                              <Eye size={15} /> View
                            </Link>
                            <Link to={`/admin/results/${a.id}`} style={{ color: '#1e40af', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.86rem', fontWeight: 700, textDecoration: 'none' }} className="hover:text-blue-600 hover:underline" >
                              <BarChart3 size={15} /> Results
                            </Link>
                            <button
                              onClick={() => handleDelete(a.id, a.title)}
                              style={{ background: 'none', border: 'none', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '0.86rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                              className="hover:text-red-600 transition-colors"
                            >
                              <Trash2 size={15} /> Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </AdminLayout>
  );
}
