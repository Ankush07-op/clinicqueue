import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function Home() {
  const { t } = useLanguage();

  const doctors = [
    { id: 1, name: 'Dr. Sharma', specialty: t('doc_1_specialty'), hours: t('doc_1_hours') },
    { id: 2, name: 'Dr. Patel', specialty: t('doc_2_specialty'), hours: t('doc_2_hours') },
    { id: 3, name: 'Dr. Singh', specialty: t('doc_3_specialty'), hours: t('doc_3_hours') }
  ];

  const services = [
    { id: 1, title: t('service_1_title'), icon: '🩺', desc: t('service_1_desc') },
    { id: 2, title: t('service_2_title'), icon: '❤️', desc: t('service_2_desc') },
    { id: 3, title: t('service_3_title'), icon: '🚑', desc: t('service_3_desc') },
    { id: 4, title: t('service_4_title'), icon: '🧪', desc: t('service_4_desc') }
  ];

  return (
    <div className="page-container home-container">
      
      {/* HERO SECTION */}
      <div className="home-hero">
        <h1 className="hero-title">{t('home_title')}</h1>
        <p className="hero-text">
          {t('home_subtitle')}
        </p>
        <Link to="/check-in" className="hero-btn">
          {t('home_btn')} &rarr;
        </Link>
      </div>

      {/* SERVICES SECTION */}
      <div className="services-section">
        <h2 className="home-section-title">{t('home_services')}</h2>
        <div className="services-grid">
          {services.map(service => (
            <div key={service.id} className="service-card">
              <div className="service-icon">{service.icon}</div>
              <h3 className="service-title">{service.title}</h3>
              <p className="service-desc">{service.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* DOCTORS SCHEDULE SECTION */}
      <div>
        <h2 className="home-section-title">{t('home_specialists')}</h2>
        <div className="doctors-grid">
          {doctors.map(doc => (
            <div key={doc.id} className="doctor-card">
              <div className="doctor-avatar">
                👨‍⚕️
              </div>
              <div>
                <h3 className="doctor-name">{doc.name}</h3>
                <p className="doctor-specialty">{doc.specialty}</p>
                <p className="doctor-hours">🕒 {doc.hours}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}