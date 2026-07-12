import { Link } from 'react-router-dom';

export default function Navbar() {
  return (
    <nav style={{ backgroundColor: '#1f2937', padding: '1rem', marginBottom: '2rem' }}>
      <div style={{ maxWidth: '1000px', margin: '0 auto', display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
        
        {/* Brand/Logo */}
        <div style={{ color: 'white', fontWeight: '900', fontSize: '1.25rem', marginRight: 'auto' }}>
          🏥 ClinicQueue
        </div>

        {/* Navigation Links */}
        <Link to="/check-in" style={{ color: '#e5e7eb', textDecoration: 'none', fontWeight: '500' }}>
          Check-In Kiosk
        </Link>
        <Link to="/dashboard" style={{ color: '#e5e7eb', textDecoration: 'none', fontWeight: '500' }}>
          Staff Dashboard
        </Link>
        <Link to="/display" style={{ color: '#e5e7eb', textDecoration: 'none', fontWeight: '500' }}>
          Waiting Room Display
        </Link>
        
      </div>
    </nav>
  );
}