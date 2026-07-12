import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

// Import our new Navbar
import Navbar from './components/Navbar.jsx'; 

import CheckIn from './pages/CheckIn.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Display from './pages/Display.jsx';

function App() {
  return (
    <BrowserRouter>
      {/* The Navbar goes OUTSIDE the Routes so it never disappears! */}
      <Navbar /> 
      
      <Routes>
        <Route path="/" element={<Navigate to="/check-in" replace />} />
        <Route path="/check-in" element={<CheckIn />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/display" element={<Display />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;