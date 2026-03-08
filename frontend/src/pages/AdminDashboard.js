import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AdminLayout from '../components/Admin/AdminLayout';
import { adminAPI } from '../services/api';
import { FileText, Users, CheckCircle, Clock, Plus, BarChart3, Eye, TrendingUp, Trash2, Activity, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

const STAT_CONFIGS = [
  { label: 'Total Assessments', key: 'total', icon: FileText, gradient: 'linear-gradient(135deg, #667eea, #764ba2)', shadow: 'rgba(102,126,234,0.35)', delay: 'fade-in-up-1' },
  { label: 'Active Now', key: 'active', icon: Zap, gradient: 'linear-gradient(135deg, #10b981, #059669)', shadow: 'rgba(16,185,129,0.35)', delay: 'fade-in-up-2' },
  { label: 'Live Candidates', key: 'live', icon: Activity, gradient: 'linear-gradient(135deg, #f59e0b, #f97316)', shadow: 'rgba(245,158,11,0.35)', delay: 'fade-in-up-3' },
  { label: 'Total Candidates', key: 'cands', icon: Users, gradient: 'linear-gradient(135deg, #06b6d4, #3b82f6)', shadow: 'rgba(6,182,212,0.35)', delay: 'fade-in-up-4' },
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
        <p style={{ margin: 0, fontSize: '0.8rem', color: '#6b7280', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{config.label}</p>
        <p style={{ margin: 0, fontSize: '1.9rem', fontWeight: 800, color: '#1e1e2e', lineHeight: 1.1 }}>{value}</p>
      </div>
    </div>
  );
}

const statusStyles = {
  ACTIVE: { background: 'rgba(16,185,129,0.1)', color: '#059669', border: '1px solid rgba(16,185,129,0.25)' },
  DRAFT: { background: 'rgba(245,158,11,0.1)', color: '#d97706', border: '1px solid rgba(245,158,11,0.25)' },
  CLOSED: { background: 'rgba(107,114,128,0.1)', color: '#6b7280', border: '1px solid rgba(107,114,128,0.2)' },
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
          <div style={{ width: '44px', height: '44px', border: '3px solid rgba(102,126,234,0.2)', borderTopColor: '#667eea', borderRadius: '50%', animation: 'spin 0.85s linear infinite' }} />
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
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#f59e0b', animation: 'pulse 1.5s infinite' }} />
              <h2 style={{ margin: 0, fontWeight: 700, color: '#1e1e2e', fontSize: '1rem' }}>Live Candidate Activity</h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem' }}>
              {candidates.filter(c => c.status === 'IN_PROGRESS').length === 0 ? (
                <div style={{ padding: '1.5rem', background: 'rgba(0,0,0,0.02)', borderRadius: '1rem', border: '1px dashed #e5e7eb', color: '#9ca3af', fontSize: '0.85rem' }}>
                  No candidates currently in a test.
                </div>
              ) : (
                candidates.filter(c => c.status === 'IN_PROGRESS').map(c => (
                  <div key={c.id} style={{ background: 'white', padding: '1rem', borderRadius: '1rem', boxShadow: '0 2px 10px rgba(0,0,0,0.03)', border: '1px solid rgba(0,0,0,0.05)', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'rgba(245,158,11,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f59e0b' }}>
                      <Activity size={18} />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: 0, fontWeight: 600, fontSize: '0.9rem', color: '#1e1e2e', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.name}</p>
                      <p style={{ margin: 0, fontSize: '0.75rem', color: '#6b7280' }}>Testing in progress...</p>
                    </div>
                    <div style={{ padding: '4px 8px', borderRadius: '6px', background: '#fef3c7', color: '#d97706', fontSize: '0.7rem', fontWeight: 700 }}>LIVE</div>
                  </div>
                ))
              )}
            </div>
          </div>
          <style>{`@keyframes pulse{0%{opacity:1}50%{opacity:0.4}100%{opacity:1}}`}</style>

          {/* Assessments Table */}
          <div style={{ background: 'white', borderRadius: '1rem', boxShadow: '0 2px 20px rgba(0,0,0,0.06)', overflow: 'hidden', border: '1px solid rgba(0,0,0,0.04)' }}>
            <div style={{ padding: '1.1rem 1.5rem', borderBottom: '1px solid #f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ margin: 0, fontWeight: 700, color: '#1e1e2e', fontSize: '1rem' }}>All Assessments</h2>
              <button
                onClick={() => navigate('/admin/assessments/create')}
                style={{ display: 'flex', alignItems: 'center', gap: '4px', background: 'none', border: 'none', color: '#667eea', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}
              >
                <Plus size={14} /> New
              </button>
            </div>

            {assessments.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '4rem 1rem' }}>
                <div style={{ width: '64px', height: '64px', background: 'rgba(102,126,234,0.1)', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
                  <FileText size={28} color="#667eea" />
                </div>
                <p style={{ color: '#6b7280', marginBottom: '1rem' }}>No assessments yet. Create your first one!</p>
                <button onClick={() => navigate('/admin/assessments/create')} className="btn-primary">
                  Create Assessment
                </button>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#fafafa' }}>
                      {['Title', 'Duration', 'Questions', 'Status', 'Actions'].map(h => (
                        <th key={h} style={{ padding: '0.75rem 1.5rem', textAlign: 'left', fontSize: '0.72rem', color: '#9ca3af', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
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
                        <td style={{ padding: '1rem 1.5rem', fontWeight: 600, color: '#1e1e2e', fontSize: '0.9rem' }}>{a.title}</td>
                        <td style={{ padding: '1rem 1.5rem', color: '#6b7280', display: 'flex', alignItems: 'center', gap: '5px' }}>
                          <Clock size={13} color="#9ca3af" /> {a.durationMinutes} min
                        </td>
                        <td style={{ padding: '1rem 1.5rem', color: '#6b7280' }}>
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
                        <td style={{ padding: '1rem 1.5rem' }}>
                          <div style={{ display: 'flex', gap: '1rem' }}>
                            <Link to={`/admin/assessments/${a.id}`} style={{ color: '#667eea', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.84rem', fontWeight: 500, textDecoration: 'none' }}>
                              <Eye size={14} /> View
                            </Link>
                            <Link to={`/admin/results/${a.id}`} style={{ color: '#10b981', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.84rem', fontWeight: 500, textDecoration: 'none' }}>
                              <BarChart3 size={14} /> Results
                            </Link>
                            <button
                              onClick={() => handleDelete(a.id, a.title)}
                              style={{ background: 'none', border: 'none', color: '#ef4444', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.84rem', fontWeight: 500, cursor: 'pointer', padding: 0 }}
                            >
                              <Trash2 size={14} /> Delete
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
