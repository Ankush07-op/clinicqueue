import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';

import Navbar from './components/Navbar.jsx'; 
import Home from './pages/Home.jsx'; // <-- Import the new Home page
import CheckIn from './pages/CheckIn.jsx';
import DoctorDashboard from './pages/DoctorDashboard.jsx'; // <-- Import Doctor Dashboard
import StaffDashboard from './pages/StaffDashboard.jsx'; // <-- Import Staff Dashboard
import Display from './pages/Display.jsx';
import Footer from './components/Footer.jsx'; // <-- Import the new Footer
import Login from './pages/Login.jsx'; // <-- Import Login page
import PatientDashboard from './pages/PatientDashboard.jsx'; // <-- Import Patient Dashboard
import ProfileSettings from './pages/ProfileSettings.jsx'; // <-- Import Profile Settings
import LiveTicket from './pages/LiveTicket.jsx'; // <-- Import Live Ticket

function AppContent() {
  const location = useLocation();
  // Hides the footer on staff/doctor management/display workspaces for clean UI space
  const showFooter = !['/dashboard', '/doctor-dashboard', '/staff-dashboard', '/display', '/profile-settings', '/live-ticket'].includes(location.pathname);

  return (
    <>
      <Navbar /> 
      
      <Routes>
        {/* Change the root route to render the Home component */}
        <Route path="/" element={<Home />} />
        
        <Route path="/check-in" element={<CheckIn />} />
        <Route path="/dashboard" element={<Navigate to="/doctor-dashboard" replace />} />
        <Route path="/doctor-dashboard" element={<DoctorDashboard />} />
        <Route path="/staff-dashboard" element={<StaffDashboard />} />
        <Route path="/display" element={<Display />} />
        <Route path="/login" element={<Login />} />
        <Route path="/patient-dashboard" element={<PatientDashboard />} />
        <Route path="/profile-settings" element={<ProfileSettings />} />
        <Route path="/live-ticket" element={<LiveTicket />} />
      </Routes>

      {showFooter && <Footer />}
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