import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AdminLayout from '../components/Admin/AdminLayout';
import { adminAPI } from '../services/api';
import { Code, HelpCircle, Users, Send, BarChart3, Play, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AssessmentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [assessment, setAssessment] = useState(null);
  const [candidates, setCandidates] = useState([]);
  const [selectedCandidates, setSelectedCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inviting, setInviting] = useState(false);

  const fetchDetails = () => {
    setLoading(true);
    Promise.all([adminAPI.getAssessment(id), adminAPI.getCandidates()])
      .then(([aRes, cRes]) => {
        setAssessment(aRes.data);
        setCandidates(cRes.data || []);
      })
      .catch(() => toast.error('Failed to load'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDetails();
  }, [id]);

  const handleInvite = async () => {
    if (selectedCandidates.length === 0) return toast.error('Select at least one candidate');
    setInviting(true);
    try {
      await adminAPI.inviteCandidates(parseInt(id), selectedCandidates);
      toast.success(`Invitations sent to ${selectedCandidates.length} candidate(s)!`);
      setSelectedCandidates([]);
      fetchDetails(); // Refresh to show ACTIVE status
    } catch {
      toast.error('Failed to send invitations');
    } finally {
      setInviting(false);
    }
  };

  const handleActivate = async () => {
    try {
      await adminAPI.updateAssessment(id, { ...assessment, status: 'ACTIVE' });
      toast.success('Assessment activated!');
      fetchDetails();
    } catch {
      toast.error('Failed to activate assessment');
    }
  };

  const toggleCandidate = (cid) => {
    setSelectedCandidates(prev =>
      prev.includes(cid) ? prev.filter(x => x !== cid) : [...prev, cid]
    );
  };

  if (loading) return (
    <AdminLayout title="">
      <div className="flex justify-center py-20">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
      </div>
    </AdminLayout>
  );

  return (
    <AdminLayout
      title={assessment?.title}
      breadcrumbs={[
        { label: 'Dashboard', path: '/admin' },
        { label: assessment?.title || 'Assessment' }
      ]}>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Details */}
        <div className="lg:col-span-2 space-y-4">
          {/* Stats */}
          <div className="grid grid-cols-3 gap-4">
            <div className="card text-center">
              <Code size={24} className="text-indigo-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-800">{assessment?.totalCodingQuestions || 0}</p>
              <p className="text-gray-500 text-sm">Coding Questions</p>
            </div>
            <div className="card text-center">
              <HelpCircle size={24} className="text-green-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-800">{assessment?.totalQuizQuestions || 0}</p>
              <p className="text-gray-500 text-sm">Quiz Questions</p>
            </div>
            <div className="card text-center">
              <Play size={24} className="text-yellow-500 mx-auto mb-2" />
              <p className="text-2xl font-bold text-gray-800">{assessment?.durationMinutes}</p>
              <p className="text-gray-500 text-sm">Minutes</p>
            </div>
          </div>

          {/* Description */}
          {assessment?.description && (
            <div className="card">
              <h2 className="font-semibold text-gray-800 mb-2">Description</h2>
              <p className="text-gray-600">{assessment.description}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3">
            <button onClick={() => navigate(`/admin/results/${id}`)}
              className="btn-secondary flex items-center gap-2">
              <BarChart3 size={16} /> View Results
            </button>
            {assessment?.status === 'DRAFT' && (
              <button onClick={handleActivate}
                className="btn-primary flex items-center gap-2"
                style={{ background: 'linear-gradient(135deg, #10b981, #059669)' }}>
                <CheckCircle size={16} /> Activate Assessment
              </button>
            )}
          </div>
        </div>

        {/* Right: Invite Candidates */}
        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
            <Users size={18} className="text-indigo-500" /> Invite Candidates
          </h2>

          <div className="space-y-2 max-h-64 overflow-y-auto mb-4">
            {candidates.length === 0 ? (
              <p className="text-gray-400 text-sm text-center py-4">No candidates available</p>
            ) : candidates.map(c => (
              <label key={c.id}
                className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer border transition-colors ${selectedCandidates.includes(c.id) ? 'border-indigo-300 bg-indigo-50' : 'border-transparent hover:bg-gray-50'
                  }`}>
                <input type="checkbox"
                  checked={selectedCandidates.includes(c.id)}
                  onChange={() => toggleCandidate(c.id)}
                  className="accent-indigo-600" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">{c.name}</p>
                  <p className="text-xs text-gray-400 truncate">{c.email}</p>
                </div>
                {c.status === 'INVITED' && (
                  <CheckCircle size={14} className="text-green-400 flex-shrink-0" />
                )}
              </label>
            ))}
          </div>

          <button onClick={handleInvite} disabled={inviting || selectedCandidates.length === 0}
            className="w-full btn-primary flex items-center justify-center gap-2 disabled:opacity-50">
            <Send size={16} />
            {inviting ? 'Sending...' : `Send Invitations (${selectedCandidates.length})`}
          </button>

          <p className="text-xs text-gray-400 mt-2 text-center">
            Candidates will receive secure exam links via email
          </p>
        </div>
      </div>
    </AdminLayout>
  );
}
