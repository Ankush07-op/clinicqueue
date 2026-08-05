import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';

import Navbar from './components/Navbar.jsx'; 
import Home from './pages/Home.jsx'; // <-- Import the new Home page
import CheckIn from './pages/CheckIn.jsx';
import DoctorDashboard from './pages/DoctorDashboard.jsx'; // <-- Import Doctor Dashboard
import AdminDashboard from './pages/AdminDashboard.jsx'; // <-- Import Admin Dashboard
import StaffDashboard from './pages/StaffDashboard.jsx'; // <-- Import Staff Dashboard
import Display from './pages/Display.jsx';
import Footer from './components/Footer.jsx'; // <-- Import the new Footer
import Login from './pages/Login.jsx'; // <-- Import Login page
import PatientDashboard from './pages/PatientDashboard.jsx'; // <-- Import Patient Dashboard
import ProfileSettings from './pages/ProfileSettings.jsx'; // <-- Import Profile Settings
import LiveTicket from './pages/LiveTicket.jsx'; // <-- Import Live Ticket

import ContactSupport from './pages/ContactSupport.jsx';
import Faq from './pages/Faq.jsx';
import Feedback from './pages/Feedback.jsx';
import Services from './pages/Services.jsx';
import ClinicAiAssistant from './components/ClinicAiAssistant.jsx';

import ProtectedRoute from './components/ProtectedRoute.jsx';

function AppContent() {
  const location = useLocation();
  
  // Valid routes list for matching
  const validRoutes = [
    '/', '/check-in', '/dashboard', '/doctor-dashboard', '/admin-dashboard', '/staff-dashboard', 
    '/display', '/login', '/patient-dashboard', '/profile-settings', '/live-ticket',
    '/contact', '/faqs', '/feedback', '/ai-assistant', '/services'
  ];

  const isKnownRoute = validRoutes.includes(location.pathname);

  // Hides footer on specific management/patient dashboards, OR if the route is unknown (to avoid orphaned footers)
  const hideFooterRoutes = ['/dashboard', '/doctor-dashboard', '/admin-dashboard', '/staff-dashboard', '/display', '/profile-settings', '/live-ticket'];
  const showFooter = isKnownRoute && !hideFooterRoutes.includes(location.pathname);

  return (
    <>
      <Navbar /> 
      
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/check-in" element={<CheckIn />} />
        <Route path="/login" element={<Login />} />
        <Route path="/display" element={<Display />} />
        <Route path="/services" element={<Services />} />

        {/* Protected Routes */}
        <Route path="/dashboard" element={<Navigate to="/admin-dashboard" replace />} />
        <Route 
          path="/admin-dashboard" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/doctor-dashboard" 
          element={
            <ProtectedRoute allowedRoles={['doctor']}>
              <DoctorDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/staff-dashboard" 
          element={
            <ProtectedRoute allowedRoles={['staff', 'admin']}>
              <StaffDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/patient-dashboard" 
          element={
            <ProtectedRoute>
              <PatientDashboard />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/profile-settings" 
          element={
            <ProtectedRoute>
              <ProfileSettings />
            </ProtectedRoute>
          } 
        />
        <Route path="/live-ticket" element={<LiveTicket />} />
        <Route 
          path="/contact" 
          element={
            <ProtectedRoute>
              <ContactSupport />
            </ProtectedRoute>
          } 
        />
        <Route path="/faqs" element={<Faq />} />
        <Route 
          path="/feedback" 
          element={
            <ProtectedRoute>
              <Feedback />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/ai-assistant" 
          element={
            <ProtectedRoute>
              <PatientDashboard />
            </ProtectedRoute>
          } 
        />

        {/* Catch-all Wildcard Route for invalid/misspelled URLs */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {showFooter && <Footer />}

      {/* Global AI Health & Queue Assistant Chatbot Widget */}
      <ClinicAiAssistant />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;