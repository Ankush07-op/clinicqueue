import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const isHindi = language === 'hi';

  const doctors = [
    { 
      id: 1, 
      name: 'Dr. Sharma', 
      specialty: t('doc_1_specialty'), 
      hours: t('doc_1_hours'), 
      exp: '12 Years', 
      rating: '4.9', 
      reviews: '240',
      avatar: '🩺',
      param: 'sharma'
    },
    { 
      id: 2, 
      name: 'Dr. Patel', 
      specialty: t('doc_2_specialty'), 
      hours: t('doc_2_hours'), 
      exp: '15 Years', 
      rating: '4.8', 
      reviews: '310',
      avatar: '❤️',
      param: 'patel'
    },
    { 
      id: 3, 
      name: 'Dr. Singh', 
      specialty: t('doc_3_specialty'), 
      hours: t('doc_3_hours'), 
      exp: '8 Years', 
      rating: '4.7', 
      reviews: '185',
      avatar: '🚨',
      param: 'urgent'
    }
  ];

  const services = [
    { id: 1, title: t('service_1_title'), icon: '🩺', desc: t('service_1_desc') },
    { id: 2, title: t('service_2_title'), icon: '❤️', desc: t('service_2_desc') },
    { id: 3, title: t('service_3_title'), icon: '🚑', desc: t('service_3_desc') },
    { id: 4, title: t('service_4_title'), icon: '🧪', desc: t('service_4_desc') }
  ];

  const packages = [
    {
      id: 'lite',
      title: isHindi ? 'बुनियादी स्वास्थ्य जांच (Lite)' : 'Essential Lite Package',
      price: '₹1,499',
      tests: isHindi ? '२8 परीक्षण पैरामीटर' : '28 Key Test Parameters',
      includes: isHindi 
        ? ['पूर्ण रक्त गणना (CBC)', 'रक्त शर्करा (Fasting)', 'मूत्र जांच (Routine)', 'किडनी फंक्शन (Serum Creatinine)']
        : ['Complete Blood Count (CBC)', 'Fasting Blood Sugar', 'Urinalysis (Routine)', 'Kidney Function (Creatinine)'],
      color: 'var(--primary)'
    },
    {
      id: 'smart',
      title: isHindi ? 'स्मार्ट स्वास्थ्य जांच (Smart)' : 'Active Smart Check',
      price: '₹2,999',
      tests: isHindi ? '४५ परीक्षण पैरामीटर' : '45 Key Test Parameters',
      includes: isHindi 
        ? ['लिवर फंक्शन टेस्ट (LFT)', 'किडनी प्रोफाइल (KFT)', 'लिपिड प्रोफाइल (Cholesterol)', 'थायराइड प्रोफाइल (TSH)']
        : ['Liver Function Test (LFT)', 'Kidney Profile (KFT)', 'Lipid Profile (Cholesterol)', 'Thyroid Profile (TSH)'],
      color: 'var(--secondary)'
    },
    {
      id: 'comprehensive',
      title: isHindi ? 'व्यापक स्वास्थ्य जांच (Complete)' : 'Comprehensive Whole Body',
      price: '₹4,999',
      tests: isHindi ? '६५ परीक्षण पैरामीटर' : '65+ Test Parameters',
      includes: isHindi 
        ? ['विटामिन डी और बी12', 'एचबीए1सी (HbA1c)', 'कार्डियक रिस्क मार्कर', 'इलेक्ट्रोलाइट्स प्रोफाइल']
        : ['Vitamin D & B12 Levels', 'HbA1c (Diabetes Tracker)', 'Cardiac Risk Markers', 'Electrolytes Profile'],
      color: '#10b981'
    }
  ];

  const specialties = [
    { id: 'general', title: isHindi ? 'सामान्य चिकित्सा' : 'General Medicine', icon: '🩺', desc: isHindi ? 'दैनिक स्वास्थ्य समस्याओं के परामर्श' : 'Consultations for daily health issues' },
    { id: 'cardiology', title: isHindi ? 'हृदय रोग' : 'Cardiology', icon: '❤️', desc: isHindi ? 'हृदय स्वास्थ्य की देखभाल' : 'Advanced heart health monitoring' },
    { id: 'urgent', title: isHindi ? 'आपातकालीन देखभाल' : 'Urgent Care', icon: '🚑', desc: isHindi ? 'गैर-जानलेवा बीमारियों का उपचार' : 'Immediate support for acute issues' },
    { id: 'diabetology', title: isHindi ? 'मधुमेह विशेषज्ञ' : 'Diabetology & Endo', icon: '🍬', desc: isHindi ? 'रक्त शर्करा और हार्मोनल प्रबंधन' : 'Blood sugar and hormone therapy' },
    { id: 'orthopedic', title: isHindi ? 'हड्डी रोग' : 'Orthopedics', icon: '🦴', desc: isHindi ? 'हद्वियों और जोड़ों का इलाज' : 'Joint and bone condition remedies' },
    { id: 'dental', title: isHindi ? 'दंत चिकित्सा' : 'Dentistry & Hygiene', icon: '🦷', desc: isHindi ? 'दांतों की सफाई और उपचार' : 'Teeth cleanup and orthodontic care' }
  ];

  const testimonials = [
    {
      id: 1,
      name: isHindi ? 'अमित वर्मा' : 'Amit Verma',
      role: isHindi ? 'मरीज' : 'Patient',
      text: isHindi 
        ? '“डिजिटल कतार प्रणाली एक जीवन रक्षक है। मैंने घर से चेक-इन किया, अपने फोन पर अपने टोकन को ट्रैक किया, और अपनी बारी आने पर ही प्रवेश किया। प्रतीक्षा कक्ष की कोई चिंता नहीं!”'
        : '“The digital queue system is a lifesaver. I checked in from home, tracked my token on my phone, and walked in right when my turn came. No waiting room anxiety!”',
      rating: 5,
      avatarInitials: 'AV',
      avatarBg: 'rgba(14, 165, 233, 0.08)',
      avatarColor: 'var(--primary-dark)'
    },
    {
      id: 2,
      name: isHindi ? 'प्रिया नायर' : 'Priya Nair',
      role: isHindi ? 'मरीज' : 'Patient',
      text: isHindi 
        ? '“उत्कृष्ट विशेषज्ञ और बहुत ही विनम्र स्टाफ। डॉ. पटेल ने मेरे कार्डियोलॉजी परीक्षण के दौरान अत्यधिक धैर्य दिखाया। संपूर्ण शरीर जांच पैकेज बहुत ही किफायती है।”'
        : '“Excellent specialists and super polite staff. Dr. Patel was extremely patient during my cardiology screening. The whole-body check package is very affordable.”',
      rating: 5,
      avatarInitials: 'PN',
      avatarBg: 'rgba(99, 102, 241, 0.08)',
      avatarColor: 'var(--secondary)'
    },
    {
      id: 3,
      name: isHindi ? 'अंकुश पांडे' : 'Ankush Pandey',
      role: isHindi ? 'मरीज' : 'Patient',
      text: isHindi 
        ? '“असाधारण अनुभव! लाइव टिकट का अनुमान अविश्वसनीय रूप से सटीक है। मैं कुशल चिकित्सा सेवाओं की तलाश करने वाले किसी भी व्यक्ति को क्लीनिकक्यू केयर की अत्यधिक अनुशंसा करता हूं।”'
        : '“Outstanding experience! The live ticket estimate is incredibly accurate. I highly recommend ClinicQueue Care to anyone looking for efficient medical services.”',
      rating: 5,
      avatarInitials: 'AP',
      avatarBg: 'rgba(16, 185, 129, 0.08)',
      avatarColor: '#10b981'
    }
  ];

  const getHeroTarget = () => {
    if (!user) return '/login';
    return user.role === 'admin' ? '/doctor-dashboard' : '/patient-dashboard';
  };

  const getHeroLabel = () => {
    if (!user) return isHindi ? 'अभी लॉगिन / रजिस्टर करें' : 'Login / Register Now';
    return user.role === 'admin' ? (isHindi ? 'डॉक्टर डैशबोर्ड पर जाएं' : 'Go to Doctor Dashboard') : (isHindi ? 'मरीज डैशबोर्ड पर जाएं' : 'Go to Patient Dashboard');
  };

  const handleQuickBook = (doctorParam) => {
    if (!user) {
      navigate('/login');
    } else {
      navigate(`/patient-dashboard?doctor=${doctorParam}`);
    }
  };

  return (
    <div className="home-container">
      
      {/* 1. HERO SECTION WITH A MODERN TWO-COLUMN PRESENTATION */}
      <div className="home-hero-section">
        <div className="hero-left">
          <span className="hero-badge">⚡ {isHindi ? 'स्मार्ट कतार प्रबंधन' : 'Smart Digital Queue System'}</span>
          <h1 className="hero-title">{t('home_title')}</h1>
          <p className="hero-text">
            {t('home_subtitle')}
          </p>
          <div className="hero-actions">
            <Link to={getHeroTarget()} className="hero-btn-primary">
              {getHeroLabel()} &rarr;
            </Link>
            <a href="#packages-section" className="hero-btn-secondary">
              {isHindi ? 'पैकेज देखें' : 'View Packages'}
            </a>
          </div>
        </div>

        <div className="hero-right">
          <div className="hero-card-mockup">
            <div className="mockup-header">
              <div className="mockup-dot red"></div>
              <div className="mockup-dot yellow"></div>
              <div className="mockup-dot green"></div>
            </div>
            <div className="mockup-body">
              <div className="mockup-status">
                <span className="status-label">{isHindi ? 'वर्तमान में सेवा में' : 'Now Serving'}</span>
                <span className="status-token">#104</span>
              </div>
              <div className="mockup-divider"></div>
              <div className="mockup-info">
                <p><strong>{isHindi ? 'औसत प्रतीक्षा समय:' : 'Avg. Wait Time:'}</strong> ~12 {isHindi ? 'मिनट' : 'mins'}</p>
                <div className="progress-bar-container">
                  <div className="progress-bar-fill" style={{ width: '65%' }}></div>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                  ⭐ {isHindi ? 'लाइव कतार ट्रैकिंग सक्षम' : 'Live queue tracking enabled'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. QUICK ACTIONS GRID */}
      <div className="quick-actions-section">
        <div className="quick-action-card" onClick={() => handleQuickBook('general')}>
          <div className="action-icon-wrapper blue">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
          </div>
          <div>
            <h3>{isHindi ? 'डिजिटल चेक-इन' : 'Virtual Check-In'}</h3>
            <p>{isHindi ? 'घर से ही लाइन में लगें' : 'Join the clinic queue from anywhere'}</p>
          </div>
        </div>

        <div className="quick-action-card" onClick={() => handleQuickBook('sharma')}>
          <div className="action-icon-wrapper indigo">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          </div>
          <div>
            <h3>{isHindi ? 'डॉक्टर खोजें' : 'Find Specialists'}</h3>
            <p>{isHindi ? 'हमारे अनुभवी डॉक्टरों से परामर्श लें' : 'Consult with our experienced medical staff'}</p>
          </div>
        </div>

        <div className="quick-action-card" onClick={() => { document.getElementById('packages-section')?.scrollIntoView({ behavior: 'smooth' }); }}>
          <div className="action-icon-wrapper emerald">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>
          </div>
          <div>
            <h3>{isHindi ? 'स्वास्थ्य पैकेज' : 'Health Packages'}</h3>
            <p>{isHindi ? 'निवारक जांच और रियायती लैब परीक्षण' : 'Preventative care and discounted body checks'}</p>
          </div>
        </div>

        <div className="quick-action-card" onClick={() => handleQuickBook('urgent')}>
          <div className="action-icon-wrapper rose">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
          </div>
          <div>
            <h3>{isHindi ? 'आपातकालीन देखभाल' : 'Urgent Care'}</h3>
            <p>{isHindi ? '24/7 तुरंत डॉक्टर की आवश्यकता के लिए' : 'For non-life threatening medical requirements'}</p>
          </div>
        </div>
      </div>

      {/* 3. CLINIC STATS & TRUST INDICATORS */}
      <div className="trust-stats-section">
        <div className="stat-item">
          <h2>20+</h2>
          <p>{isHindi ? 'विशेषज्ञ चिकित्सक' : 'Skilled Specialists'}</p>
        </div>
        <div className="stat-item border-left-right">
          <h2>&lt; 12m</h2>
          <p>{isHindi ? 'औसत प्रतीक्षा समय' : 'Avg Queue Wait'}</p>
        </div>
        <div className="stat-item border-left-right">
          <h2>10k+</h2>
          <p>{isHindi ? 'संतुष्ट मरीज' : 'Happy Patients'}</p>
        </div>
        <div className="stat-item">
          <h2>99%</h2>
          <p>{isHindi ? 'सकारात्मक समीक्षा' : 'Satisfaction Rate'}</p>
        </div>
      </div>

      {/* 4. CLINIC SERVICES SUMMARY */}
      <div className="services-section">
        <h2 className="home-section-title">{t('home_services')}</h2>
        <p className="section-subtitle">
          {isHindi ? 'हम हर स्तर पर गुणवत्तापूर्ण देखभाल प्रदान करते हैं' : 'We provide state-of-the-art diagnostic and clinical treatments.'}
        </p>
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

      {/* 5. RECOMMENDED HEALTH PACKAGES (PROHEALTH CONCEPT) */}
      <div className="packages-container-section" id="packages-section">
        <h2 className="home-section-title">{isHindi ? 'अनुशंसित स्वास्थ्य पैकेज' : 'Recommended Health Packages'}</h2>
        <p className="section-subtitle">
          {isHindi ? 'रोगों की शुरुआती पहचान के लिए निवारक स्वास्थ्य परीक्षण' : 'Comprehensive and preventive diagnostics made simple and affordable.'}
        </p>
        
        <div className="packages-grid">
          {packages.map(pkg => (
            <div key={pkg.id} className="package-card" style={{ borderTop: `4px solid ${pkg.color}` }}>
              <div className="package-header">
                <span className="pkg-badge" style={{ backgroundColor: pkg.color + '20', color: pkg.color }}>{pkg.tests}</span>
                <h3 className="pkg-title">{pkg.title}</h3>
                <div className="pkg-price-row">
                  <span className="pkg-price">{pkg.price}</span>
                  <span className="pkg-price-sub">/ {isHindi ? 'व्यक्ति' : 'person'}</span>
                </div>
              </div>
              <div className="package-body">
                <ul className="pkg-features-list">
                  {pkg.includes.map((feature, i) => (
                    <li key={i}>
                      <span className="bullet-tick" style={{ color: pkg.color }}>✓</span> {feature}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="package-footer">
                <button 
                  onClick={() => handleQuickBook(pkg.id)}
                  className="pkg-btn"
                  style={{
                    backgroundColor: pkg.color,
                    boxShadow: `0 4px 12px ${pkg.color}25`
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.filter = 'brightness(0.9)'}
                  onMouseLeave={(e) => e.currentTarget.style.filter = 'none'}
                >
                  {isHindi ? 'बुक जांच पैकेज' : 'Book Package Now'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6. SPECIALTY CLINICS SECTOR */}
      <div className="specialties-container-section">
        <h2 className="home-section-title">{isHindi ? 'विशेषज्ञ क्लीनिक' : 'Our Specialty Clinics'}</h2>
        <p className="section-subtitle">
          {isHindi ? 'विशिष्ट बीमारियों के लिए समर्पित विशेषज्ञता' : 'Dedicated support teams for focused organ care and checkups.'}
        </p>

        <div className="specialties-grid">
          {specialties.map(spec => (
            <div key={spec.id} className="specialty-card" onClick={() => handleQuickBook(spec.id)}>
              <span className="specialty-emoji">{spec.icon}</span>
              <h3>{spec.title}</h3>
              <p>{spec.desc}</p>
              <span className="arrow-link">&rarr;</span>
            </div>
          ))}
        </div>
      </div>

      {/* 7. DOCTORS SCHEDULE SECTION WITH RATINGS & BADGES */}
      <div className="doctors-section">
        <h2 className="home-section-title">{t('home_specialists')}</h2>
        <p className="section-subtitle">
          {isHindi ? 'योग्य डॉक्टरों की टीम से तत्काल सलाह लें' : 'Consult live with qualified medical practitioners.'}
        </p>

        <div className="doctors-grid">
          {doctors.map(doc => (
            <div key={doc.id} className="doctor-card-premium">
              <div className="doc-header-row">
                <div className="doc-avatar-styled">
                  {doc.avatar}
                </div>
                <div className="doc-rating-badge">
                  ⭐ <span>{doc.rating}</span> <span className="doc-reviews">({doc.reviews})</span>
                </div>
              </div>

              <div className="doc-body-details">
                <h3 className="doctor-name-styled">{doc.name}</h3>
                <p className="doctor-specialty-styled">{doc.specialty}</p>
                <div className="doc-meta-info">
                  <span className="doc-exp">💼 {doc.exp} {isHindi ? 'अनुभव' : 'Exp'}</span>
                  <span className="doctor-hours-styled">🕒 {doc.hours}</span>
                </div>
              </div>

              <div className="doc-footer-action">
                <button 
                  onClick={() => handleQuickBook(doc.param)} 
                  className="doc-booking-btn"
                >
                  🏥 {isHindi ? 'क्विक चेक-इन' : 'Quick Check-In'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 8. TESTIMONIALS SECTION */}
      <div className="testimonials-section">
        <h2 className="home-section-title">{isHindi ? 'हमारे मरीजों के विचार' : 'What Our Patients Say'}</h2>
        <p className="section-subtitle">
          {isHindi ? 'क्लीनिकक्यू केयर के साथ मरीजों के अनुभव और कहानियां' : 'Real experiences from patients who saved time and got premium care.'}
        </p>

        <div className="testimonials-grid">
          {testimonials.map(t => (
            <div key={t.id} className="testimonial-card">
              <div className="testimonial-header">
                <div className="testimonial-avatar" style={{ backgroundColor: t.avatarBg, color: t.avatarColor }}>
                  {t.avatarInitials}
                </div>
                <div className="testimonial-meta">
                  <h4 className="testimonial-name">{t.name}</h4>
                  <p className="testimonial-role">{t.role}</p>
                </div>
                <div className="testimonial-stars">
                  {'★'.repeat(t.rating)}
                </div>
              </div>
              <p className="testimonial-text">{t.text}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}