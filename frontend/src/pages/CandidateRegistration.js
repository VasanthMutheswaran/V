import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, Phone, CheckCircle, ArrowRight, Upload } from 'lucide-react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

export default function CandidateRegistration() {
    const { token } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        countryCode: '+91',
        phone: ''
    });
    const [resume, setResume] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!resume) {
            toast.error('Please upload your resume');
            return;
        }

        setLoading(true);
        try {
            await authAPI.updateCandidateProfile(token, formData, resume);
            toast.success('Registration complete!');
            navigate(`/exam/${token}`);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-white flex overflow-hidden">
            {/* Left side: Guide & Branding */}
            <div className="hidden lg:flex lg:w-1/2 bg-blue-900 relative flex-col justify-between p-16">
                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
                <div className="absolute inset-0 bg-gradient-to-br from-blue-900 via-blue-950 to-slate-950" />

                <div className="relative z-10 flex items-center gap-4 text-white">
                    <div className="w-12 h-12 bg-blue-500 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/20">
                        <User size={24} className="text-white" />
                    </div>
                    <span className="font-black text-xl uppercase tracking-widest">Candidate Onboarding</span>
                </div>

                <div className="relative z-10 space-y-10">
                    <div>
                        <h2 className="text-5xl font-black text-white leading-tight tracking-tighter mb-6">
                            Ready to show your<br />
                            <span className="text-blue-500 underline decoration-white/20 underline-offset-8">True Potential?</span>
                        </h2>
                        <p className="text-blue-200 text-lg font-medium leading-relaxed max-w-md italic">
                            You're just one step away from your assessment. Complete your profile accurately to ensure smooth proctoring and result processing.
                        </p>
                    </div>

                    <div className="space-y-6">
                        <div className="flex items-center gap-5 group">
                            <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-blue-500/20 transition-all">
                                <span className="text-blue-400 font-black">01</span>
                            </div>
                            <div>
                                <h4 className="text-white font-black uppercase tracking-widest text-sm">Identity Verification</h4>
                                <p className="text-blue-300/60 text-xs font-bold uppercase tracking-tight">Legal name matches required</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-5 group">
                            <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center group-hover:bg-blue-500/20 transition-all">
                                <span className="text-blue-400 font-black">02</span>
                            </div>
                            <div>
                                <h4 className="text-white font-black uppercase tracking-widest text-sm">Resume Portfolio</h4>
                                <p className="text-blue-300/60 text-xs font-bold uppercase tracking-tight">PDF or DOC format only</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="relative z-10">
                    <div className="flex items-center gap-3 text-blue-400">
                        <CheckCircle size={16} />
                        <span className="text-[10px] font-black uppercase tracking-[0.3em]">Encrypted Data Transmission</span>
                    </div>
                </div>
            </div>

            {/* Right side: Registration Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-16 relative overflow-y-auto">
                <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-50 rounded-full blur-[100px] opacity-50 -z-10" />

                <div className="max-w-md w-full">
                    <div className="mb-10 lg:text-left text-center">
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter mb-4">Create Profile</h1>
                        <p className="text-slate-500 font-medium italic">All fields are mandatory for assessment eligibility</p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">First Name</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="John"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all shadow-sm"
                                    value={formData.firstName}
                                    onChange={e => setFormData({ ...formData, firstName: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Last Name</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Doe"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all shadow-sm"
                                    value={formData.lastName}
                                    onChange={e => setFormData({ ...formData, lastName: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email Terminal</label>
                            <div className="relative group">
                                <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                                    <User size={18} />
                                </div>
                                <input
                                    type="email"
                                    required
                                    placeholder="john.doe@example.com"
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-5 py-4 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all shadow-sm"
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mobile Contact</label>
                            <div className="flex gap-3">
                                <input
                                    type="text"
                                    required
                                    placeholder="+91"
                                    className="w-24 bg-slate-50 border border-slate-200 rounded-2xl px-3 py-4 text-sm font-black text-center text-blue-600 focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={formData.countryCode}
                                    onChange={e => setFormData({ ...formData, countryCode: e.target.value })}
                                />
                                <div className="relative flex-1 group">
                                    <div className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-blue-500 transition-colors pointer-events-none">
                                        <Phone size={18} />
                                    </div>
                                    <input
                                        type="tel"
                                        required
                                        placeholder="Mobile Number"
                                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-12 pr-5 py-4 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all shadow-sm"
                                        value={formData.phone}
                                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Resume Document</label>
                            <input
                                type="file"
                                accept=".pdf,.doc,.docx"
                                onChange={e => setResume(e.target.files[0])}
                                className="hidden"
                                id="resume-upload"
                            />
                            <label
                                htmlFor="resume-upload"
                                className={`w-full flex items-center gap-4 px-6 py-5 border-2 border-dashed rounded-2xl cursor-pointer transition-all ${resume ? 'border-blue-500 bg-blue-50 shadow-md' : 'border-slate-200 bg-slate-50 hover:border-blue-300 hover:bg-white'
                                    }`}
                            >
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${resume ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                                    {resume ? <CheckCircle size={24} /> : <Upload size={24} />}
                                </div>
                                <div className="flex-1 overflow-hidden">
                                    <p className={`text-sm font-black truncate uppercase tracking-tight ${resume ? 'text-blue-900' : 'text-slate-400'}`}>
                                        {resume ? resume.name : 'Select Resume File'}
                                    </p>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase">PDF, DOC up to 5MB</p>
                                </div>
                            </label>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white font-black py-5 rounded-2xl shadow-xl shadow-blue-600/20 flex items-center justify-center gap-3 transition-all active:scale-[0.98] uppercase tracking-[0.2em] text-xs mt-4"
                        >
                            {loading ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                            ) : (
                                <>
                                    Confirm Enrollment <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="mt-12 text-center text-[9px] text-slate-400 font-black uppercase tracking-[0.3em]">
                        Validated by <span className="text-blue-600">SecureProctor™</span>
                    </p>
                </div>
            </div>
        </div>
    );
}
