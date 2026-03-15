import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import DeviceCheck from '../components/Candidate/DeviceCheck';
import { ShieldCheck, ArrowRight, ShieldAlert } from 'lucide-react';

export default function SystemCheckPage() {
    const { token } = useParams();
    const navigate = useNavigate();
    const [passed, setPassed] = useState(false);

    const handleComplete = () => {
        setPassed(true);
        // Store passing status in session storage
        sessionStorage.setItem(`systemCheck_${token}`, 'passed');
    };

    const handleProceed = () => {
        navigate(`/exam/register/${token}`);
    };

    return (
        <div className="min-h-screen bg-[#f8fafc] p-6 lg:p-12" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            <div className="max-w-5xl mx-auto">
                {/* Module Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                    <div className="space-y-2">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-900 rounded-xl flex items-center justify-center shadow-lg shadow-blue-900/20">
                                <ShieldCheck className="text-blue-200" size={24} />
                            </div>
                            <h1 className="text-3xl font-black text-blue-950 uppercase tracking-tighter">System Integrity</h1>
                        </div>
                        <p className="text-slate-500 font-bold text-sm uppercase tracking-widest pl-1">Module 01: Hardware & Connectivity Calibration</p>
                    </div>

                    {passed ? (
                        <button
                            onClick={handleProceed}
                            className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs flex items-center gap-3 shadow-xl shadow-green-900/20 transition-all animate-bounce"
                        >
                            Continue to Profile <ArrowRight size={18} />
                        </button>
                    ) : (
                        <div className="flex items-center gap-3 bg-blue-50 border border-blue-100 px-6 py-3 rounded-2xl">
                            <ShieldAlert className="text-blue-600" size={20} />
                            <span className="text-[10px] font-black text-blue-900 uppercase tracking-widest">Calibration Required</span>
                        </div>
                    )}
                </div>

                {/* Device Check Component Container */}
                <div className="bg-white rounded-[3rem] shadow-[0_40px_100px_rgba(30,58,138,0.05)] border border-slate-100 overflow-hidden">
                    <DeviceCheck onComplete={handleComplete} />
                </div>

                <div className="mt-12 text-center">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
                        Secure Verification Protocol • Virtusa Integrated Systems
                    </p>
                </div>
            </div>
        </div>
    );
}
