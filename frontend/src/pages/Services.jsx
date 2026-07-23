import React from 'react';
import { useNavigate } from 'react-router-dom';
import PatientSidebar from '../components/PatientSidebar';
import { useLanguage } from '../context/LanguageContext';

export default function Services() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const isHindi = language === 'hi';

  const allServices = [
    {
      id: 'general',
      title: isHindi ? 'सामान्य चिकित्सा (General Medicine)' : 'General Medicine & Consultation',
      icon: '🩺',
      desc: isHindi ? 'दैनिक बीमारियों, बुखार, सर्दी और सामान्य स्वास्थ्य परामर्श के लिए प्राथमिक देखभाल।' : 'Primary healthcare for routine illness, fevers, infections, and preventative health checks.',
      doctor: 'Dr. Sharma',
      badge: 'Available Today',
      color: '#0ea5e9'
    },
    {
      id: 'cardiology',
      title: isHindi ? 'हृदय रोग विज्ञान (Cardiology)' : 'Cardiology & Heart Care',
      icon: '❤️',
      desc: isHindi ? 'ईसीजी, बीपी मॉनिटरिंग और उन्नत हृदय देखभाल।' : 'Specialized heart care, blood pressure control, ECG screenings, and cardiac diagnostics.',
      doctor: 'Dr. Patel',
      badge: 'Specialist',
      color: '#ef4444'
    },
    {
      id: 'urgent',
      title: isHindi ? 'आपातकालीन और त्वरित देखभाल (Urgent Care)' : 'Urgent & Emergency Care',
      icon: '🚑',
      desc: isHindi ? 'अचानक बीमारी या चोटों के लिए त्वरित प्राथमिक चिकित्सा।' : 'Immediate walk-in priority care for acute illnesses, minor trauma, and urgent symptoms.',
      doctor: 'Dr. Singh',
      badge: '24/7 Priority',
      color: '#f59e0b'
    },
    {
      id: 'diabetology',
      title: isHindi ? 'मधुमेह और एंडोक्राइनोलॉजी (Diabetology)' : 'Diabetology & Endocrinology',
      icon: '🍬',
      desc: isHindi ? 'रक्त शर्करा (HbA1c), थायराइड और हार्मोनल संतुलन की देखरेख।' : 'Blood sugar management, HbA1c tracking, thyroid care, and metabolic health.',
      doctor: 'Dr. Sharma',
      badge: 'Specialist',
      color: '#8b5cf6'
    },
    {
      id: 'orthopedic',
      title: isHindi ? 'हड्डी और जोड़ रोग (Orthopedics)' : 'Orthopedics & Joint Care',
      icon: '🦴',
      desc: isHindi ? 'जोड़ों का दर्द, फ्रैक्चर और रीढ़ की हड्डी के उपचार।' : 'Comprehensive treatment for joint pain, arthritis, bone fractures, and spine care.',
      doctor: 'Dr. Sharma',
      badge: 'Specialist',
      color: '#10b981'
    },
    {
      id: 'dental',
      title: isHindi ? 'दंत चिकित्सा (Dentistry)' : 'Dentistry & Oral Hygiene',
      icon: '🦷',
      desc: isHindi ? 'दांतों की सफाई, फिलिंग और मौखिक स्वास्थ्य सुधार।' : 'Teeth cleaning, cavity fillings, root canals, and preventative oral health procedures.',
      doctor: 'Dr. Sharma',
      badge: 'Clinic Care',
      color: '#06b6d4'
    },
    {
      id: 'pathology',
      title: isHindi ? 'पैथोलॉजी एवं लैब परीक्षण (Pathology Lab)' : 'Diagnostic & Pathology Labs',
      icon: '🧪',
      desc: isHindi ? 'रक्त जांच, CBC, LFT, KFT और त्वरित लैब परिणाम रिपोर्ट।' : 'Full blood counts, liver/kidney profiles, lipid panels, and quick digital lab results.',
      doctor: 'Lab Desk',
      badge: 'Diagnostics',
      color: '#6366f1'
    }
  ];

  const packages = [
    {
      id: 'lite',
      title: isHindi ? 'हेल्थ चेकअप पैकेज: Lite' : 'Essential Lite Package',
      price: '₹1,499',
      tests: '28 Test Parameters (CBC, Sugar, Creatinine)'
    },
    {
      id: 'smart',
      title: isHindi ? 'हेल्थ चेकअप पैकेज: Smart Check' : 'Active Smart Body Check',
      price: '₹2,999',
      tests: '45 Test Parameters (LFT, KFT, Lipid, Thyroid)'
    },
    {
      id: 'comprehensive',
      title: isHindi ? 'हेल्थ चेकअप पैकेज: Full Body' : 'Comprehensive Full Body',
      price: '₹4,999',
      tests: '65+ Test Parameters (Vit D/B12, HbA1c, Cardiac)'
    }
  ];

  const handleBookService = (serviceId) => {
    navigate(`/patient-dashboard?doctor=${serviceId}`);
  };

  return (
    <div className="patient-layout-full">
      <PatientSidebar />
      <div className="patient-main-content-full">
        <div className="page-container" style={{ margin: 0, width: '100%', maxWidth: '950px' }}>
          
          {/* Header */}
          <div className="dashboard-header" style={{ marginBottom: '2rem' }}>
            <div>
              <h1 className="dashboard-title">🏥 Clinic Services & Specialties</h1>
              <p className="checkin-subtitle">Explore our medical departments, lab diagnostics, and book instant queue tokens.</p>
            </div>
          </div>

          {/* Medical Services Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem', marginBottom: '2.5rem' }}>
            {allServices.map((svc) => (
              <div
                key={svc.id}
                style={{
                  background: '#ffffff',
                  borderRadius: '20px',
                  padding: '1.5rem',
                  border: '1.5px solid var(--border-color)',
                  boxShadow: '0 4px 18px rgba(0,0,0,0.03)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transition: 'all 0.25s ease',
                  borderTop: `4px solid ${svc.color}`
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.85rem' }}>
                    <span style={{ fontSize: '2rem' }}>{svc.icon}</span>
                    <span style={{
                      fontSize: '0.7rem',
                      fontWeight: '800',
                      padding: '0.2rem 0.6rem',
                      borderRadius: '8px',
                      background: `${svc.color}15`,
                      color: svc.color,
                      letterSpacing: '0.5px'
                    }}>
                      {svc.badge}
                    </span>
                  </div>

                  <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)' }}>
                    {svc.title}
                  </h3>
                  <p style={{ margin: '0 0 1rem', fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                    {svc.desc}
                  </p>
                </div>

                <div style={{ paddingTop: '1rem', borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '600' }}>
                    👨‍⚕️ {svc.doctor}
                  </span>
                  <button
                    onClick={() => handleBookService(svc.id)}
                    style={{
                      background: svc.color,
                      color: '#ffffff',
                      border: 'none',
                      padding: '0.45rem 0.95rem',
                      borderRadius: '10px',
                      fontSize: '0.82rem',
                      fontWeight: '800',
                      cursor: 'pointer',
                      boxShadow: `0 4px 12px ${svc.color}35`,
                      transition: 'transform 0.2s ease'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-1px)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}
                  >
                    Check In →
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Health Checkup Packages Section */}
          <div style={{ marginBottom: '2.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '1rem', color: 'var(--text-primary)' }}>
              🧪 Preventive Health Packages
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '1.25rem' }}>
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  style={{
                    background: '#f8fafc',
                    borderRadius: '16px',
                    padding: '1.25rem',
                    border: '1.5px solid var(--border-color)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between'
                  }}
                >
                  <div>
                    <h4 style={{ margin: '0 0 0.4rem', fontSize: '1rem', fontWeight: '800', color: 'var(--text-primary)' }}>{pkg.title}</h4>
                    <span style={{ fontSize: '1.2rem', fontWeight: '900', color: 'var(--primary-dark)' }}>{pkg.price}</span>
                    <p style={{ margin: '0.5rem 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{pkg.tests}</p>
                  </div>
                  <button
                    onClick={() => handleBookService(pkg.id)}
                    className="btn-primary"
                    style={{ marginTop: '1rem', padding: '0.5rem', fontSize: '0.85rem' }}
                  >
                    Book Package Token
                  </button>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
