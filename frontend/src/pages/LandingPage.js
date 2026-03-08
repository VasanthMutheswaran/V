import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function LandingPage() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex flex-col font-sans relative overflow-hidden bg-slate-900">
            {/* Dynamic Background Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/30 blur-[120px] rounded-full animate-pulse-slow"></div>
                <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 blur-[150px] rounded-full"></div>
                <div className="absolute top-[20%] right-[20%] w-[30%] h-[30%] bg-indigo-500/20 blur-[100px] rounded-full animate-float"></div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 z-10">

                {/* Main Titles */}
                <div className="text-center mb-16 space-y-4">
                    <div className="inline-block px-4 py-1.5 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-300 text-sm font-medium tracking-wide shadow-[0_0_15px_rgba(59,130,246,0.2)] mb-4">
                        Next Generation Evaluation
                    </div>
                    <h1 className="text-4xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 tracking-tight leading-tight drop-shadow-lg">
                        Virtusa AI Proctoring &<br />Assessment Platform
                    </h1>
                    <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto font-light">
                        Secure, intelligent, and seamless evaluation environment for future talent.
                    </p>
                </div>

                {/* Cards Container */}
                <div className="w-full max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 px-4">

                    {/* Admin Portal Card */}
                    <div
                        onClick={() => navigate('/login')}
                        className="cursor-pointer group relative overflow-hidden rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 p-8 flex flex-col hover:bg-white/10 transition-all duration-500 shadow-2xl hover:shadow-blue-500/20 hover:-translate-y-1"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mb-6 shadow-lg">
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-3">Admin Portal</h2>
                        <p className="text-slate-400 text-sm flex-grow leading-relaxed font-light">
                            Create tests, generate AI MCQs, manage assignments, and configure platform settings.
                        </p>
                    </div>

                    {/* HR Dashboard Card */}
                    <div
                        onClick={() => navigate('/login')}
                        className="cursor-pointer group relative overflow-hidden rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 p-8 flex flex-col hover:bg-white/10 transition-all duration-500 shadow-2xl hover:shadow-purple-500/20 hover:-translate-y-1"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mb-6 shadow-lg">
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-3">HR Dashboard</h2>
                        <p className="text-slate-400 text-sm flex-grow leading-relaxed font-light">
                            View comprehensive analytics, track candidate scores, and finalize selections.
                        </p>
                    </div>

                    {/* Candidate Portal Card */}
                    <div className="group relative overflow-hidden rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 p-8 flex flex-col transition-all duration-500 shadow-2xl">
                        <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center mb-6 shadow-lg">
                            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                        </div>
                        <h2 className="text-2xl font-bold text-white mb-3">Candidate Portal</h2>
                        <p className="text-slate-400 text-sm mb-6 leading-relaxed font-light">
                            Candidates will receive a secure, unique test link directly via email. Please check your inbox.
                        </p>
                        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4 mt-auto">
                            <span className="text-emerald-400 font-semibold block mb-1.5 text-sm flex items-center gap-2">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
                                System Check Available
                            </span>
                            <p className="text-emerald-200/70 text-xs">
                                Access the practice environment to verify your webcam and microphone before the real exam.
                            </p>
                        </div>
                    </div>

                </div>
            </div>

            {/* Footer */}
            <footer className="mt-auto py-8 text-center text-sm text-slate-500 border-t border-white/5 bg-slate-900/50 backdrop-blur-md z-10">
                &copy; {new Date().getFullYear()} Virtusa AI Proctoring Platform. All rights reserved.
            </footer>
        </div>
    );
}
