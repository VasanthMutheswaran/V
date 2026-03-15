import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function LandingPage() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex flex-col font-sans bg-slate-50 text-slate-900">
            <div className="flex-1 flex flex-col items-center justify-center py-16 px-4 sm:px-6 lg:px-8 z-10">

                {/* Main Titles */}
                <div className="text-center mb-16 space-y-4">
                    <div className="inline-block px-4 py-1.5 rounded-full border border-blue-200 bg-white text-blue-900 text-sm font-bold tracking-wide shadow-sm mb-4">
                        Next Generation Evaluation
                    </div>
                    <h1 className="text-4xl md:text-6xl font-extrabold text-blue-950 tracking-tight leading-tight">
                        Virtusa AI Proctoring &<br />Assessment Platform
                    </h1>
                    <p className="text-lg md:text-xl text-slate-500 max-w-2xl mx-auto font-medium">
                        Secure, intelligent, and seamless evaluation environment for future talent.
                    </p>
                </div>

                {/* Cards Container */}
                <div className="w-full max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 px-4">

                    {/* Admin Portal Card */}
                    <div
                        onClick={() => navigate('/login')}
                        className="cursor-pointer group bg-white rounded-xl border border-blue-100 p-8 flex flex-col hover:border-blue-300 hover:shadow-md transition-all duration-300 shadow-sm"
                    >
                        <div className="w-14 h-14 bg-slate-100 rounded-lg flex items-center justify-center mb-6 text-blue-900 group-hover:bg-blue-900 group-hover:text-white transition-colors duration-300">
                            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                        </div>
                        <h2 className="text-2xl font-bold text-blue-950 mb-2">Admin Portal</h2>
                        <p className="text-slate-500 text-sm flex-grow leading-relaxed font-medium">
                            Create tests, manage assignments, and configure platform settings.
                        </p>
                    </div>

                    {/* HR Dashboard Card */}
                    <div
                        onClick={() => navigate('/login')}
                        className="cursor-pointer group bg-white rounded-xl border border-blue-100 p-8 flex flex-col hover:border-blue-300 hover:shadow-md transition-all duration-300 shadow-sm"
                    >
                        <div className="w-14 h-14 bg-slate-100 rounded-lg flex items-center justify-center mb-6 text-blue-900 group-hover:bg-blue-900 group-hover:text-white transition-colors duration-300">
                            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
                        </div>
                        <h2 className="text-2xl font-bold text-blue-950 mb-2">HR Dashboard</h2>
                        <p className="text-slate-500 text-sm flex-grow leading-relaxed font-medium">
                            View comprehensive analytics, track candidate scores, and finalize selections.
                        </p>
                    </div>

                    {/* Candidate Portal Card */}
                    <div className="group bg-white rounded-xl border border-blue-100 p-8 flex flex-col transition-all duration-300 shadow-sm">
                        <div className="w-14 h-14 bg-slate-100 rounded-lg flex items-center justify-center mb-6 text-blue-900">
                            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                        </div>
                        <h2 className="text-2xl font-bold text-blue-950 mb-2">Candidate Portal</h2>
                        <p className="text-slate-500 text-sm mb-6 leading-relaxed font-medium">
                            Candidates receive a secure, unique test link directly via email.
                        </p>
                        <div className="bg-blue-50 border border-blue-100 rounded-lg p-4 mt-auto">
                            <span className="text-blue-900 font-bold block mb-1.5 text-sm flex items-center gap-2">
                                <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
                                System Check Available
                            </span>
                            <p className="text-blue-800 text-xs font-medium">
                                Access the practice environment to verify your webcam and microphone before the real exam.
                            </p>
                        </div>
                    </div>

                </div>
            </div>

            {/* Footer */}
            <footer className="mt-auto py-8 text-center text-sm font-medium text-slate-500 border-t border-slate-200 bg-white">
                &copy; {new Date().getFullYear()} Virtusa AI Proctoring Platform. All rights reserved.
            </footer>
        </div>
    );
}
