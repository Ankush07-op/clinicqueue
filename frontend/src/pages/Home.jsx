import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const navigate = useNavigate();

  const isHindi = language === 'hi';

  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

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
    { 
      id: 'general', 
      title: isHindi ? 'सामान्य चिकित्सा (General Medicine)' : 'General Medicine & Routine Care', 
      icon: '🩺', 
      desc: isHindi ? 'बुनियादी स्वास्थ्य जांच, नियमित बीमारी और निवारक परामर्श' : 'Comprehensive health evaluations, fever treatment, and preventative care.',
      doctor: 'Dr. Sharma',
      badge: 'Available Today',
      color: '#0ea5e9'
    },
    { 
      id: 'cardiology', 
      title: isHindi ? 'हृदय रोग (Cardiology)' : 'Cardiology & Heart Care', 
      icon: '❤️', 
      desc: isHindi ? 'उन्नत हृदय स्वास्थ्य की देखभाल, बीपी व ईसीजी जांच' : 'Advanced heart health monitoring, ECG screenings, and cardiac consultations.',
      doctor: 'Dr. Patel',
      badge: 'Specialist',
      color: '#ef4444'
    },
    { 
      id: 'urgent', 
      title: isHindi ? 'आपातकालीन देखभाल (Urgent Care)' : 'Urgent & Emergency Care', 
      icon: '🚑', 
      desc: isHindi ? 'गैर-जानलेवा बीमारियों और चोटों का त्वरित प्राथमिक इलाज' : 'Immediate walk-in priority care for acute illnesses and symptoms.',
      doctor: 'Dr. Singh',
      badge: '24/7 Priority',
      color: '#f59e0b'
    },
    { 
      id: 'diabetology', 
      title: isHindi ? 'मधुमेह एवं एंडोक्राइनोलॉजी' : 'Diabetology & Endocrinology', 
      icon: '🍬', 
      desc: isHindi ? 'रक्त शर्करा (HbA1c), थायराइड और हार्मोनल संतुलन उपचार' : 'Blood sugar management, HbA1c tracking, and hormonal health.',
      doctor: 'Dr. Sharma',
      badge: 'Specialist',
      color: '#8b5cf6'
    },
    { 
      id: 'orthopedic', 
      title: isHindi ? 'हड्डी एवं जोड़ रोग (Orthopedics)' : 'Orthopedics & Joint Care', 
      icon: '🦴', 
      desc: isHindi ? 'हड्डियों, जोड़ों का दर्द, फ्रैक्चर और आर्थराइटिस इलाज' : 'Joint pain remedies, arthritis, bone fractures, and spine care.',
      doctor: 'Dr. Sharma',
      badge: 'Specialist',
      color: '#10b981'
    },
    { 
      id: 'dental', 
      title: isHindi ? 'दंत चिकित्सा (Dentistry)' : 'Dentistry & Oral Hygiene', 
      icon: '🦷', 
      desc: isHindi ? 'दांतों की सफाई, फिलिंग और मौखिक स्वच्छता देखभाल' : 'Teeth cleanup, orthodontic care, fillings, and preventative hygiene.',
      doctor: 'Dr. Sharma',
      badge: 'Clinic Care',
      color: '#06b6d4'
    },
    { 
      id: 'pathology', 
      title: isHindi ? 'पैथोलॉजी एवं लैब जांच' : 'Diagnostic & Pathology Labs', 
      icon: '🧪', 
      desc: isHindi ? 'रक्त जांच, सीबीसी, लिवर-किडनी प्रोफाइल त्वरित परिणाम' : 'On-site blood work, CBC, lipid profiles, and digital lab diagnostics.',
      doctor: 'Lab Desk',
      badge: 'Diagnostics',
      color: '#6366f1'
    }
  ];

  // Auto-play sliding timer
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % services.length);
    }, 3500);
    return () => clearInterval(interval);
  }, [isPaused, services.length]);

  const prevSlide = () => {
    setActiveSlide((prev) => (prev === 0 ? services.length - 1 : prev - 1));
  };

  const nextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % services.length);
  };

  const packages = [
    {
      id: 'lite',
      title: isHindi ? 'बुनियादी स्वास्थ्य जांच (Lite)' : 'Essential Lite Package',
      price: '₹1,499',
      tests: isHindi ? '२8 परीक्षण पैरामीटर' : '28 Key Test Parameters',
      includes: isHindi 
        ? ['पूर्ण रक्त गणना (CBC)', 'रक्त शर्करा (Fasting)', 'मूत्र जांच (Routine)', 'किडनी फंक्शन (Serum Creatinine)']
        : ['Complete Blood Count (CBC)', 'Fasting Blood Sugar', 'Urinalysis (Routine)', 'Kidney Function (Creatinine)'],
      color: '#0ea5e9'
    },
    {
      id: 'smart',
      title: isHindi ? 'स्मार्ट स्वास्थ्य जांच (Smart)' : 'Active Smart Check',
      price: '₹2,999',
      tests: isHindi ? '४५ परीक्षण पैरामीटर' : '45 Key Test Parameters',
      includes: isHindi 
        ? ['लिवर फंक्शन टेस्ट (LFT)', 'किडनी प्रोफाइल (KFT)', 'लिपिड प्रोफाइल (Cholesterol)', 'थायराइड प्रोफाइल (TSH)']
        : ['Liver Function Test (LFT)', 'Kidney Profile (KFT)', 'Lipid Profile (Cholesterol)', 'Thyroid Profile (TSH)'],
      color: '#8b5cf6'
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
      navigate(`/login?redirectDoctor=${doctorParam}`);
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
            <a href="#services-section" className="hero-btn-secondary">
              {isHindi ? 'सेवाएं देखें' : 'Explore Services'}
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

      {/* 4. 3-CARD CENTER FOCUS SLIDER WITH HIGHLIGHTED MIDDLE & BLURRED SIDES */}
      <div className="services-section" id="services-section">
        <h2 className="home-section-title">
          {isHindi ? 'चिकित्सा सेवाएं एवं विशेषज्ञता' : 'Our Medical Specialties & Services'}
        </h2>
        <p className="section-subtitle">
          {isHindi ? 'विशिष्ट बीमारियों और जांच के लिए ऑटो-स्लाइडिंग कतार बुकिंग' : 'Explore medical services with 3D center focus highlight and instant check-in.'}
        </p>

        {/* 3-Card Showcase Wrapper */}
        <div
          className="focus-slider-wrapper"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Arrow Left */}
          <button
            onClick={prevSlide}
            className="carousel-side-arrow-btn left"
            title="Previous Service"
            aria-label="Previous Service"
          >
            ❮
          </button>

          {/* 3 Cards Row */}
          <div className="focus-slider-cards-row">
            {(() => {
              const total = services.length;
              const leftIdx = (activeSlide - 1 + total) % total;
              const centerIdx = activeSlide;
              const rightIdx = (activeSlide + 1) % total;

              const visibleCards = [
                { item: services[leftIdx], position: 'left' },
                { item: services[centerIdx], position: 'center' },
                { item: services[rightIdx], position: 'right' }
              ];

              return visibleCards.map(({ item, position }) => {
                const isCenter = position === 'center';
                return (
                  <div
                    key={item.id}
                    className={`focus-card ${position}`}
                    onClick={() => {
                      if (position === 'left') prevSlide();
                      if (position === 'right') nextSlide();
                      if (position === 'center') handleQuickBook(item.id);
                    }}
                    style={{
                      borderTop: isCenter ? `5px solid ${item.color}` : '3px solid #cbd5e1'
                    }}
                  >
                    <div className="single-card-header">
                      <span className="single-card-icon" style={{ fontSize: isCenter ? '2.75rem' : '2.1rem' }}>
                        {item.icon}
                      </span>
                      <span
                        className="single-card-badge"
                        style={{
                          backgroundColor: isCenter ? `${item.color}18` : '#f1f5f9',
                          color: isCenter ? item.color : '#64748b'
                        }}
                      >
                        {item.badge}
                      </span>
                    </div>

                    <h3 className="single-card-title" style={{ fontSize: isCenter ? '1.35rem' : '1.1rem' }}>
                      {item.title}
                    </h3>
                    <p className="single-card-desc" style={{ fontSize: isCenter ? '0.95rem' : '0.85rem' }}>
                      {item.desc}
                    </p>

                    <div className="single-card-footer">
                      <div className="single-card-doc-info" style={{ fontSize: isCenter ? '0.9rem' : '0.8rem' }}>
                        <span>👨‍⚕️ {item.doctor}</span>
                      </div>
                      {isCenter ? (
                        <button
                          className="single-card-action-btn"
                          style={{ backgroundColor: item.color }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleQuickBook(item.id);
                          }}
                        >
                          Check In Now →
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: '700' }}>
                          Click to Focus ➔
                        </span>
                      )}
                    </div>
                  </div>
                );
              });
            })()}
          </div>

          {/* Arrow Right */}
          <button
            onClick={nextSlide}
            className="carousel-side-arrow-btn right"
            title="Next Service"
            aria-label="Next Service"
          >
            ❯
          </button>
        </div>

        {/* Dot Indicators */}
        <div className="carousel-dots-container" style={{ marginTop: '2rem' }}>
          {services.map((svc, idx) => (
            <button
              key={svc.id}
              onClick={() => setActiveSlide(idx)}
              className={`carousel-dot ${idx === activeSlide ? 'active' : ''}`}
              title={svc.title}
              aria-label={`Go to ${svc.title}`}
              style={{ backgroundColor: idx === activeSlide ? svc.color : '#cbd5e1' }}
            />
          ))}
        </div>
      </div>

      {/* 5. RECOMMENDED HEALTH PACKAGES */}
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
                >
                  {isHindi ? 'बुक जांच पैकेज' : 'Book Package Now →'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6. DOCTORS SCHEDULE SECTION WITH RATINGS & BADGES */}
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

      {/* 7. TESTIMONIALS SECTION */}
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