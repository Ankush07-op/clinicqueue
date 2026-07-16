import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';

import Navbar from './components/Navbar.jsx'; 
import Home from './pages/Home.jsx'; // <-- Import the new Home page
import CheckIn from './pages/CheckIn.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Display from './pages/Display.jsx';
import Footer from './components/Footer.jsx'; // <-- Import the new Footer

function AppContent() {
  const location = useLocation();
  // Conditionally show footer only on public pages (Home & Check-In)
  const showFooter = location.pathname !== '/dashboard' && location.pathname !== '/display';

  return (
    <>
      <Navbar /> 
      
      <Routes>
        {/* Change the root route to render the Home component */}
        <Route path="/" element={<Home />} />
        
        <Route path="/check-in" element={<CheckIn />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/display" element={<Display />} />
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