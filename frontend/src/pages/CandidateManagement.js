import React, { useState, useEffect } from 'react';
import AdminLayout from '../components/Admin/AdminLayout';
import { adminAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Plus, Search, UserCheck, Mail } from 'lucide-react';

export default function CandidateManagement() {
  const [candidates, setCandidates] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [addLoading, setAddLoading] = useState(false);

  useEffect(() => {
    adminAPI.getCandidates()
      .then(r => setCandidates(r.data || []))
      .catch(() => toast.error('Failed to load candidates'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = candidates.filter(c =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email) return toast.error('Name and email are required');
    setAddLoading(true);
    try {
      const { data } = await adminAPI.addCandidate(form);
      setCandidates([...candidates, data]);
      setForm({ name: '', email: '', phone: '' });
      setShowAdd(false);
      toast.success('Candidate added!');
    } catch {
      toast.error('Failed to add candidate (email may already exist)');
    } finally {
      setAddLoading(false);
    }
  };

  const statusColor = (s) => ({
    PENDING: 'bg-white border border-blue-200 text-blue-700',
    INVITED: 'bg-blue-50 border border-blue-200 text-blue-800',
    IN_PROGRESS: 'bg-blue-100 border border-blue-300 text-blue-900',
    COMPLETED: 'bg-blue-900 text-white',
    REJECTED: 'bg-slate-50 border border-slate-300 text-slate-400 line-through',
  }[s] || 'bg-blue-50 text-blue-600');

  return (
    <AdminLayout title="Candidate Management"
      breadcrumbs={[{ label: 'Dashboard', path: '/admin' }, { label: 'Candidates' }]}>

      <div className="bg-white rounded-xl shadow-sm border border-blue-100 overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-blue-50 flex items-center justify-between gap-4 bg-slate-50/50">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-blue-400" />
            <input className="input-field pl-9 text-sm border-blue-100 focus:border-blue-400" placeholder="Search candidates..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button onClick={() => setShowAdd(!showAdd)}
            className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={16} /> Add Candidate
          </button>
        </div>

        {/* Add Form */}
        {showAdd && (
          <div className="px-6 py-5 bg-blue-50/30 border-b border-blue-100">
            <h3 className="font-bold text-blue-900 mb-4">Add New Candidate</h3>
            <form onSubmit={handleAdd} className="flex gap-3 flex-wrap">
              <input className="input-field flex-1 min-w-[180px]" placeholder="Full Name *"
                value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
              <input className="input-field flex-1 min-w-[200px]" type="email" placeholder="Email *"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              <input className="input-field flex-1 min-w-[150px]" placeholder="Phone"
                value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
              <button type="submit" disabled={addLoading}
                className="btn-primary disabled:opacity-60">
                {addLoading ? 'Adding...' : 'Add'}
              </button>
              <button type="button" onClick={() => setShowAdd(false)} className="btn-secondary">Cancel</button>
            </form>
          </div>
        )}

        {/* Table */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-9 w-9 border-b-2 border-blue-900"></div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-slate-400 bg-white">
            <UserCheck size={48} className="mx-auto mb-4 text-blue-100" />
            <p className="font-medium">{search ? 'No matching candidates' : 'No candidates added yet'}</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase tracking-widest font-bold border-b border-blue-50">
              <tr>
                <th className="px-6 py-4 text-left">Name</th>
                <th className="px-6 py-4 text-left">Email</th>
                <th className="px-6 py-4 text-left">Phone</th>
                <th className="px-6 py-4 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-blue-50">
              {filtered.map(c => (
                <tr key={c.id} className="hover:bg-blue-50/30 transition-colors">
                  <td className="px-6 py-4 font-bold text-blue-900">{c.name}</td>
                  <td className="px-6 py-4 text-slate-600 flex items-center gap-2 font-medium">
                    <Mail size={14} className="text-blue-300" />{c.email}
                  </td>
                  <td className="px-6 py-4 text-slate-600 font-medium">{c.phone || '—'}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(c.status)}`}>
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        <div className="px-6 py-4 bg-slate-50 border-t border-blue-50 text-xs font-bold text-slate-500 uppercase tracking-wider">
          {filtered.length} of {candidates.length} candidates
        </div>
      </div>
    </AdminLayout>
  );
}
