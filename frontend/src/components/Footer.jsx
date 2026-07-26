import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useQueue } from '../context/QueueContext';
import { playChime } from '../utils/chime';

export default function Footer() {
  const { language, t } = useLanguage();
  const { patients } = useQueue();
  const isHindi = language === 'hi';

  const handleSubscribe = (e) => {
    e.preventDefault();
    playChime('success');
    if (window.Swal) {
      window.Swal.fire({
        icon: 'success',
        title: isHindi ? 'सदस्यता सफल!' : 'Subscription Successful!',
        text: isHindi ? 'स्वास्थ्य सुझावों के लिए धन्यवाद।' : 'Thank you for subscribing to our weekly health tips.',
        confirmButtonColor: '#0284c7'
      });
    }
  };

  const getClinicStatus = () => {
    const now = new Date();
    const day = now.getDay(); 
    const hr = now.getHours();
    
    if (day === 0) {
      return {
        open: false,
        text: isHindi ? '🔴 बंद (रविवार अवकाश)' : '🔴 Closed Now (Sunday holiday)'
      };
    }
    
    if (hr >= 9 && hr < 19) {
      return {
        open: true,
        text: isHindi ? '🟢 खुला है (शाम 7:00 बजे तक)' : '🟢 Open Now (Closes at 7:00 PM)'
      };
    }
    
    return {
      open: false,
      text: isHindi ? '🔴 बंद है (सुबह 9:00 बजे खुलेगा)' : '🔴 Closed Now (Opens at 9:00 AM)'
    };
  };

  return (
    <footer className="app-footer">
      <div className="footer-container">
        
        {/* Column 1: Clinic Overview & Socials */}
        <div className="footer-section main-info">
          <h3 className="footer-logo">🏥 ClinicQueue Care</h3>
          <p className="footer-tagline">
            {isHindi 
              ? 'प्रतीक्षा समय को कम करने और नैदानिक ​​दक्षता को अधिकतम करने के लिए अभिनव डिजिटल कतार स्वास्थ्य प्रबंधन।' 
              : 'Pioneering digital queue healthcare management to minimize waiting times and maximize clinical efficiency.'}
          </p>

          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.4rem 0.75rem',
            borderRadius: '20px',
            background: 'rgba(255, 255, 255, 0.05)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            fontSize: '0.8rem',
            fontWeight: '800',
            color: '#ffffff',
            marginBottom: '0.75rem',
            alignSelf: 'flex-start'
          }}>
            {getClinicStatus().text}
          </div>

          <p style={{ margin: '0 0 1.25rem 0', fontSize: '0.82rem', color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            📊 <strong>{isHindi ? 'सक्रिय कतार:' : 'Active Queue Load:'}</strong> {patients.filter(p => p.status === 'Waiting' || p.status === 'In Progress').length} {isHindi ? 'मरीज प्रतीक्षा में' : 'Patients waiting'}
          </p>
          <div className="footer-emergency-badge">
            <span className="alert-emoji">🚨</span> 
            <div>
              <p className="emergency-label">{isHindi ? 'आपातकालीन हेल्पलाइन' : 'EMERGENCY HELPLINE'}</p>
              <p className="emergency-number">102 / +91-8447691601</p>
            </div>
          </div>
          <div className="footer-socials">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-icon-btn" aria-label="Facebook">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-icon-btn" aria-label="Twitter">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"/></svg>
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-icon-btn" aria-label="Instagram">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/></svg>
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="social-icon-btn" aria-label="LinkedIn">
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
            </a>
          </div>
        </div>

        {/* Column 2: Medical Services Links */}
        <div className="footer-section">
          <h4>{isHindi ? 'चिकित्सा सेवाएं' : 'Medical Services'}</h4>
          <ul className="footer-links-list">
            <li><Link to="/patient-dashboard?doctor=sharma">{t('type_general')}</Link></li>
            <li><Link to="/patient-dashboard?doctor=patel">{t('type_followup')}</Link></li>
            <li><Link to="/patient-dashboard?doctor=urgent">{t('type_urgent')}</Link></li>
            <li><Link to="/patient-dashboard">{isHindi ? 'प्रयोगशाला और निदान' : 'Diagnostics & Labs'}</Link></li>
          </ul>
        </div>

        {/* Column 3: Quick Navigation */}
        <div className="footer-section">
          <h4>{isHindi ? 'त्वरित लिंक' : 'Patient Resources'}</h4>
          <ul className="footer-links-list">
            <li><Link to="/">{t('nav_home')}</Link></li>
            <li><Link to="/patient-dashboard">{isHindi ? 'मरीज चेक-इन' : 'Virtual Check-In'}</Link></li>
            <li><Link to="/live-ticket">{t('patient_dashboard_title')}</Link></li>
            <li><Link to="/profile-settings">{isHindi ? 'प्रोफ़ाइल सेटिंग्स' : 'Profile Settings'}</Link></li>
          </ul>
        </div>

        {/* Column 4: Contact & Newsletter Subscription */}
        <div className="footer-section newsletter-info">
          <h4>{isHindi ? 'हमसे संपर्क करें' : 'Contact & Newsletter'}</h4>
          <p className="footer-contact-item">
            📍 <strong>{t('footer_address')}:</strong>{' '}
            <a 
              href="https://www.google.com/maps/dir/?api=1&destination=647b%2Fb_019a%2C+Gudamba+Thaana+Rd%2C+Jankipuram+Garden%2C+Jankipuram%2C+Lucknow%2C+Uttar+Pradesh+226021" 
              target="_blank" 
              rel="noopener noreferrer"
              style={{ color: '#0ea5e9', textDecoration: 'underline', fontWeight: '600' }}
              title="Get Directions on Google Maps"
            >
              {t('footer_address_val')}
            </a>
          </p>
          <p className="footer-contact-item" style={{ marginTop: '0.5rem' }}>
            🕒 <strong>{t('footer_hours')}:</strong> {t('footer_hours_val')}
          </p>
          
          <form onSubmit={handleSubscribe} className="footer-subscribe-form">
            <p className="subscribe-title">{isHindi ? 'स्वास्थ्य सुझावों के लिए सदस्यता लें' : 'Subscribe for Health Tips'}</p>
            <div className="subscribe-input-group">
              <input 
                type="email" 
                placeholder={isHindi ? 'ईमेल दर्ज करें...' : 'Enter email address...'} 
                required 
                className="subscribe-input"
              />
              <button type="submit" className="subscribe-btn">
                &rarr;
              </button>
            </div>
          </form>
        </div>

      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-container">
          <p className="copyright-text">{t('footer_copyright')}</p>
          <div className="footer-utility-links">
            <a href="#privacy">{isHindi ? 'गोपनीयता नीति' : 'Privacy Policy'}</a>
            <span className="dot-divider">•</span>
            <a href="#terms">{isHindi ? 'नियम और शर्तें' : 'Terms & Conditions'}</a>
            <span className="dot-divider">•</span>
            <a href="#help">{isHindi ? 'सहायता केंद्र' : 'Patient Support'}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
