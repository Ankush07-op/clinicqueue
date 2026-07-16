import { useLanguage } from '../context/LanguageContext';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="app-footer">
      <div className="footer-container">
        
        {/* Section 1: Clinic Overview & Emergency Contact */}
        <div className="footer-section main-info">
          <h3 className="footer-logo">🏥 ClinicQueue Care</h3>
          <p className="emergency-alert">
            🚨 {t('footer_emergency')}
          </p>
        </div>

        {/* Section 2: Contact Info */}
        <div className="footer-section">
          <h4>{t('footer_address')}</h4>
          <p>{t('footer_address_val')}</p>
        </div>

        {/* Section 3: Hours Info */}
        <div className="footer-section">
          <h4>{t('footer_hours')}</h4>
          <p>{t('footer_hours_val')}</p>
        </div>

      </div>

      <div className="footer-bottom">
        <p>{t('footer_copyright')}</p>
      </div>
    </footer>
  );
}
