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
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-900"></div>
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
          <div className="grid grid-cols-3 gap-4">
            <div className="card text-center shadow-sm border-blue-100 bg-white">
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mx-auto mb-3 border border-blue-100">
                <Code size={20} className="text-blue-900" />
              </div>
              <p className="text-3xl font-extrabold text-blue-900">{assessment?.totalCodingQuestions || 0}</p>
              <p className="text-slate-500 text-sm font-bold mt-1 uppercase tracking-wider">Coding <br />Questions</p>
            </div>
            <div className="card text-center shadow-sm border-blue-100 bg-white">
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mx-auto mb-3 border border-blue-100">
                <HelpCircle size={20} className="text-blue-900" />
              </div>
              <p className="text-3xl font-extrabold text-blue-900">{assessment?.totalQuizQuestions || 0}</p>
              <p className="text-slate-500 text-sm font-bold mt-1 uppercase tracking-wider">Quiz <br />Questions</p>
            </div>
            <div className="card text-center shadow-sm border-blue-100 bg-white">
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center mx-auto mb-3 border border-blue-100">
                <Play size={20} className="text-blue-900" />
              </div>
              <p className="text-3xl font-extrabold text-blue-900">{assessment?.durationMinutes}</p>
              <p className="text-slate-500 text-sm font-bold mt-1 uppercase tracking-wider">Total <br />Minutes</p>
            </div>
          </div>

          {/* Description */}
          {assessment?.description && (
            <div className="card shadow-sm border-blue-50 bg-white">
              <h2 className="font-bold text-blue-900 mb-2">Description</h2>
              <p className="text-slate-600 leading-relaxed">{assessment.description}</p>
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
                className="btn-primary flex items-center gap-2">
                <CheckCircle size={16} /> Activate Assessment
              </button>
            )}
          </div>
        </div>

        <div className="card shadow-sm border-blue-100 bg-white">
          <h2 className="font-bold text-blue-900 mb-4 flex items-center gap-2">
            <div className="p-1.5 bg-blue-50 rounded-md border border-blue-100"><Users size={18} className="text-blue-900" /></div> Invite Candidates
          </h2>

          <div className="space-y-2 max-h-64 overflow-y-auto mb-4">
            {candidates.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-6 bg-slate-50/50 rounded-lg border border-dashed border-blue-50">No candidates available</p>
            ) : candidates.map(c => (
              <label key={c.id}
                className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer border transition-all duration-200 ${selectedCandidates.includes(c.id) ? 'border-blue-900 bg-blue-50/50 shadow-sm' : 'border-slate-100 hover:bg-slate-50'
                  }`}>
                <input type="checkbox"
                  checked={selectedCandidates.includes(c.id)}
                  onChange={() => toggleCandidate(c.id)}
                  className="w-4 h-4 text-blue-900 border-blue-200 rounded focus:ring-blue-500" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-blue-900 truncate">{c.name}</p>
                  <p className="text-xs text-slate-400 truncate font-medium">{c.email}</p>
                </div>
                {c.status === 'INVITED' && (
                  <div className="flex items-center gap-1 bg-green-50 text-green-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border border-green-100">
                    <CheckCircle size={10} /> Invited
                  </div>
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
