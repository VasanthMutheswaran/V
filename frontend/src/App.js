import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import LandingPage from './pages/LandingPage';
import AdminLogin from './pages/AdminLogin';
import AdminRegister from './pages/AdminRegister';
import AdminDashboard from './pages/AdminDashboard';
import AssessmentCreate from './pages/AssessmentCreate';
import AssessmentDetail from './pages/AssessmentDetail';
import CandidateManagement from './pages/CandidateManagement';
import ResultsDashboard from './pages/ResultsDashboard';
import ExamLanding from './pages/ExamLanding';
import ExamRoom from './pages/ExamRoom';
import ExamComplete from './pages/ExamComplete';
import CandidateLogin from './pages/CandidateLogin';
import SystemCheckPage from './pages/SystemCheckPage';
import CandidateRegistration from './pages/CandidateRegistration';

function ProtectedRoute({ children, role }) {
    const { user, loading } = useAuth();
    if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
    if (!user) return <Navigate to="/login" replace />;
    if (role && user.role !== role) return <Navigate to="/" replace />;
    return children;
}

function AppRoutes() {
    const { user } = useAuth();
    return (
        <Routes>
            <Route path="/login" element={user ? <Navigate to="/admin" replace /> : <AdminLogin />} />
            <Route path="/register" element={user ? <Navigate to="/admin" replace /> : <AdminRegister />} />

            {/* Admin Routes */}
            <Route path="/admin" element={
                <ProtectedRoute role="ADMIN">
                    <AdminDashboard />
                </ProtectedRoute>
            } />
            <Route path="/admin/assessments/create" element={
                <ProtectedRoute role="ADMIN">
                    <AssessmentCreate />
                </ProtectedRoute>
            } />
            <Route path="/admin/assessments/:id" element={
                <ProtectedRoute role="ADMIN">
                    <AssessmentDetail />
                </ProtectedRoute>
            } />
            <Route path="/admin/candidates" element={
                <ProtectedRoute role="ADMIN">
                    <CandidateManagement />
                </ProtectedRoute>
            } />
            <Route path="/admin/results/:assessmentId" element={
                <ProtectedRoute role="ADMIN">
                    <ResultsDashboard />
                </ProtectedRoute>
            } />

            {/* Candidate Routes (Identity & System Integrity) */}
            <Route path="/candidate/login" element={<CandidateLogin />} />
            <Route path="/exam/check/:token" element={<SystemCheckPage />} />
            <Route path="/exam/register/:token" element={<CandidateRegistration />} />
            <Route path="/exam/:token" element={<ExamLanding />} />
            <Route path="/exam/room/:sessionId" element={<ExamRoom />} />
            <Route path="/exam/complete" element={<ExamComplete />} />

            <Route path="/" element={<LandingPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Toaster position="top-right" />
                <AppRoutes />
            </BrowserRouter>
        </AuthProvider>
    );
}
