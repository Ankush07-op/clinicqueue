import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext'; // <-- Import the hook

export default function Navbar() {
  const { language, toggleLanguage, t } = useLanguage(); // <-- Get our tools

  return (
    <nav style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)', padding: '1rem', borderBottom: '1px solid rgba(255,255,255,0.2)' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'center', justifyContent: 'space-between' }}>
        
        <Link to="/" style={{ color: 'white', fontWeight: '900', fontSize: '1.5rem', textDecoration: 'none' }}>
          🏥 ClinicQueue
        </Link>

        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Replace hardcoded text with t('key') */}
          <Link to="/" style={{ color: 'white', textDecoration: 'none', fontWeight: '500', fontSize: '0.9rem' }}>
            {t('nav_home')}
          </Link>
          <Link to="/check-in" style={{ color: 'white', textDecoration: 'none', fontWeight: '500', fontSize: '0.9rem' }}>
            {t('nav_checkin')}
          </Link>
          <Link to="/dashboard" style={{ color: 'white', textDecoration: 'none', fontWeight: '500', fontSize: '0.9rem' }}>
            {t('nav_dashboard')}
          </Link>
          <Link to="/display" style={{ color: 'white', textDecoration: 'none', fontWeight: '500', fontSize: '0.9rem' }}>
            {t('nav_display')}
          </Link>

          {/* The Language Toggle Button */}
          <button 
            onClick={toggleLanguage}
            style={{
              padding: '0.4rem 0.8rem',
              backgroundColor: 'white',
              color: 'var(--primary-dark)',
              border: 'none',
              borderRadius: '20px',
              fontWeight: 'bold',
              cursor: 'pointer',
              marginLeft: '1rem'
            }}
          >
            {language === 'en' ? 'अ/A (Hindi)' : 'A/अ (English)'}
          </button>
        </div>
      </div>
    </nav>
  );
}