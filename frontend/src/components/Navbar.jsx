import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useQueue } from '../context/QueueContext';

export default function Navbar() {
  const { language, toggleLanguage, t } = useLanguage();
  const { backendOnline } = useQueue();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        
        <Link 
          to="/" 
          className="navbar-brand" 
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}
          onClick={() => setMenuOpen(false)}
        >
          <span>🏥 ClinicQueue</span>
          {!backendOnline && (
            <span style={{ 
              fontSize: '0.7rem', 
              backgroundColor: '#e11d48', 
              color: 'white', 
              padding: '0.2rem 0.6rem', 
              borderRadius: '20px', 
              fontWeight: '500',
              letterSpacing: '0.5px',
              animation: 'pulse 2s infinite'
            }}>
              Offline Demo Mode
            </span>
          )}
        </Link>

        {/* Controls block always aligned right: Language toggle + Hamburger toggle */}
        <div className="navbar-controls">
          <button onClick={toggleLanguage} className="lang-toggle-btn">
            {language === 'en' ? 'अ/A (Hindi)' : 'A/अ (English)'}
          </button>
          
          <button 
            onClick={() => setMenuOpen(!menuOpen)} 
            className="hamburger-btn" 
            aria-label="Toggle Navigation Menu"
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/" className="navbar-item" onClick={() => setMenuOpen(false)}>
            {t('nav_home')}
          </Link>
          <Link to="/check-in" className="navbar-item" onClick={() => setMenuOpen(false)}>
            {t('nav_checkin')}
          </Link>
          <Link to="/dashboard" className="navbar-item" onClick={() => setMenuOpen(false)}>
            {t('nav_dashboard')}
          </Link>
          <Link to="/display" className="navbar-item" onClick={() => setMenuOpen(false)}>
            {t('nav_display')}
          </Link>
        </div>
        
      </div>
    </nav>
  );
}