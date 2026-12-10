import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Hospitals from './pages/Hospitals';
import HospitalDetail from './pages/HospitalDetail';
import Emergency from './pages/Emergency';
import Schemes from './pages/Schemes';
import SchemeDetail from './pages/SchemeDetail';
import Wellness from './pages/Wellness';
import ArticleDetail from './pages/ArticleDetail';
import CommunityHelp from './pages/CommunityHelp';
import RequestHelp from './pages/RequestHelp';
import MyRequests from './pages/MyRequests';
import RequestDetail from './pages/RequestDetail';
import Reminders from './pages/Reminders';
import VolunteerRegister from './pages/VolunteerRegister';
import VolunteerDashboard from './pages/VolunteerDashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import { AboutPage, PrivacyPage } from './pages/AboutPrivacy';

import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminRequests from './pages/admin/AdminRequests';
import AdminVolunteers from './pages/admin/AdminVolunteers';
import AdminHospitals from './pages/admin/AdminHospitals';
import AdminSchemes from './pages/admin/AdminSchemes';
import AdminHelplines from './pages/admin/AdminHelplines';
import AdminArticles from './pages/admin/AdminArticles';

function NotFound() {
  return (
    <div className="card">
      <h1>Page Not Found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/" className="btn btn-primary btn-sm">Return to Home</Link>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/hospitals" element={<Hospitals />} />
              <Route path="/hospitals/:slug" element={<HospitalDetail />} />
              <Route path="/emergency" element={<Emergency />} />
              <Route path="/schemes" element={<Schemes />} />
              <Route path="/schemes/:slug" element={<SchemeDetail />} />
              <Route path="/wellness" element={<Wellness />} />
              <Route path="/wellness/:slug" element={<ArticleDetail />} />
              <Route path="/community-help" element={<CommunityHelp />} />
              <Route path="/volunteer/register" element={<VolunteerRegister />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/privacy" element={<PrivacyPage />} />

              <Route
                path="/community-help/request"
                element={
                  <ProtectedRoute allowedRoles={['resident']}>
                    <RequestHelp />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-requests"
                element={
                  <ProtectedRoute allowedRoles={['resident']}>
                    <MyRequests />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-requests/:id"
                element={
                  <ProtectedRoute allowedRoles={['resident']}>
                    <RequestDetail />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/reminders"
                element={
                  <ProtectedRoute allowedRoles={['resident', 'volunteer', 'admin']}>
                    <Reminders />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute allowedRoles={['resident', 'volunteer', 'admin']}>
                    <Profile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/volunteer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['volunteer']}>
                    <VolunteerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute allowedRoles={['admin']}>
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboard />} />
                <Route path="requests" element={<AdminRequests />} />
                <Route path="volunteers" element={<AdminVolunteers />} />
                <Route path="hospitals" element={<AdminHospitals />} />
                <Route path="schemes" element={<AdminSchemes />} />
                <Route path="helplines" element={<AdminHelplines />} />
                <Route path="articles" element={<AdminArticles />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
