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
    PENDING: 'bg-yellow-100 text-yellow-700',
    INVITED: 'bg-blue-100 text-blue-700',
    IN_PROGRESS: 'bg-indigo-100 text-indigo-700',
    COMPLETED: 'bg-green-100 text-green-700',
    REJECTED: 'bg-red-100 text-red-700',
  }[s] || 'bg-gray-100 text-gray-600');

  return (
    <AdminLayout title="Candidate Management"
      breadcrumbs={[{ label: 'Dashboard', path: '/admin' }, { label: 'Candidates' }]}>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b flex items-center justify-between gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="input-field pl-9 text-sm" placeholder="Search candidates..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <button onClick={() => setShowAdd(!showAdd)}
            className="btn-primary flex items-center gap-2 text-sm">
            <Plus size={16} /> Add Candidate
          </button>
        </div>

        {/* Add Form */}
        {showAdd && (
          <div className="px-6 py-4 bg-indigo-50 border-b">
            <h3 className="font-medium text-gray-800 mb-3">Add New Candidate</h3>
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
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <UserCheck size={40} className="mx-auto mb-3 text-gray-300" />
            <p>{search ? 'No matching candidates' : 'No candidates added yet'}</p>
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 text-xs text-gray-500 uppercase">
              <tr>
                <th className="px-6 py-3 text-left">Name</th>
                <th className="px-6 py-3 text-left">Email</th>
                <th className="px-6 py-3 text-left">Phone</th>
                <th className="px-6 py-3 text-left">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 font-medium text-gray-800">{c.name}</td>
                  <td className="px-6 py-4 text-gray-600 flex items-center gap-2">
                    <Mail size={14} className="text-gray-400" />{c.email}
                  </td>
                  <td className="px-6 py-4 text-gray-600">{c.phone || '—'}</td>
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

        <div className="px-6 py-3 bg-gray-50 text-sm text-gray-500">
          {filtered.length} of {candidates.length} candidates
        </div>
      </div>
    </AdminLayout>
  );
}
