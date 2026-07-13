import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Navbar from './components/Navbar.jsx'; 
import Home from './pages/Home.jsx'; // <-- Import the new Home page
import CheckIn from './pages/CheckIn.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Display from './pages/Display.jsx';

function App() {
  return (
    <BrowserRouter>
      <Navbar /> 
      
      <Routes>
        {/* Change the root route to render the Home component */}
        <Route path="/" element={<Home />} />
        
        <Route path="/check-in" element={<CheckIn />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/display" element={<Display />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;