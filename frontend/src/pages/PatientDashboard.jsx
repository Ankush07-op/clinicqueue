import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useQueue } from '../context/QueueContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

import PatientSidebar from '../components/PatientSidebar';
import PatientPrescriptionModal from '../components/PatientPrescriptionModal';
import { playChime } from '../utils/chime';

const API_BASE = 'http://localhost:5000/api/appointments';

const SpecialtyIconPreview = ({ type }) => {
  const { language } = useLanguage();
  const isHindi = language === 'hi';

  const containerStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginTop: '0.75rem',
    padding: '0.75rem 1rem',
    background: 'rgba(2, 132, 199, 0.04)',
    border: '1.5px dashed rgba(2, 132, 199, 0.15)',
    borderRadius: '12px',
    color: 'var(--primary-dark)',
    fontWeight: '700',
    fontSize: '0.88rem'
  };

  if (type.includes('Cardio')) {
    return (
      <div style={containerStyle}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#ef4444', animation: 'pulse 1.2s infinite' }}>
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
        <span>{isHindi ? 'हृदय रोग क्लिनिक (दिल की धड़कन और नाड़ी की लाइव निगरानी सक्रिय)' : 'Cardiology Clinic (Heart Beat & Pulse Monitoring active)'}</span>
      </div>
    );
  }

  if (type.includes('Urgent')) {
    return (
      <div style={containerStyle}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#f59e0b', animation: 'bounce 1s infinite' }}>
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <line x1="12" y1="8" x2="12" y2="16" />
          <line x1="8" y1="12" x2="16" y2="12" />
        </svg>
        <span>{isHindi ? 'आपातकालीन और ट्राइएज यूनिट (त्वरित चेक-इन सक्षम)' : 'Emergency & Triage Unit (Priority check-in enabled)'}</span>
      </div>
    );
  }

  if (type.includes('Dental')) {
    return (
      <div style={containerStyle}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#10b981' }}>
          <path d="M7 12c0 2.2 1.8 4 4 4h2c2.2 0 4-1.8 4-4V5c0-1.1-.9-2-2-2h-6c-1.1 0-2 .9-2 2v7z" />
          <path d="M7 8h10M11 3v13M13 3v13" />
        </svg>
        <span>{isHindi ? 'दंत चिकित्सा और स्वच्छता विभाग (स्वच्छ एवं रोगाणुहीन)' : 'Dental Surgery & Hygiene Dept (Clean & sterile)'}</span>
      </div>
    );
  }

  if (type.includes('Ortho')) {
    return (
      <div style={containerStyle}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#6366f1' }}>
          <rect x="8" y="2" width="8" height="20" rx="4" />
          <line x1="12" y1="6" x2="12" y2="18" />
          <line x1="8" y1="12" x2="16" y2="12" />
        </svg>
        <span>{isHindi ? 'अस्थि रोग और जोड़ क्लिनिक (हड्डी रोग संबंधी सेवाएं)' : 'Orthopedics & Joint Clinic'}</span>
      </div>
    );
  }

  if (type.includes('Lab') || type.includes('Pathology')) {
    return (
      <div style={containerStyle}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#06b6d4' }}>
          <path d="M6 3h12M12 3v15M9 21h6" />
          <path d="M8 8a4 4 0 0 0 8 0" />
        </svg>
        <span>{isHindi ? 'डायग्नोस्टिक पैथोलॉजी लैब (त्वरित रिपोर्ट उपलब्ध)' : 'Diagnostic Pathology Labs (Rapid reports)'}</span>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#0284c7' }}>
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </svg>
      <span>{isHindi ? 'सामान्य चिकित्सा क्लिनिक (नियमित स्वास्थ्य परामर्श)' : 'General Practice Clinic (Routine health consultation)'}</span>
    </div>
  );
};

export default function PatientDashboard() {
  const { patients, getWaitTimeForPatient } = useQueue();
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const location = useLocation();
  const formRef = useRef(null);

  // UI State
  const [showForm, setShowForm] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewRxPatient, setViewRxPatient] = useState(null);

  // Form fields — editable so user can check-in for family members
  const [patientName, setPatientName] = useState('');
  const [patientMobile, setPatientMobile] = useState('');
  const [doctorType, setDoctorType] = useState('Dr. Sharma - General');
  const [symptoms, setSymptoms] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Auto-open and pre-fill form based on query params from homepage
  useEffect(() => {
    if (!user) return;
    const params = new URLSearchParams(location.search);
    const docParam = params.get('doctor');
    if (docParam) {
      setPatientName(user.name || '');
      setPatientMobile(user.mobile || '');
      
      const lower = docParam.toLowerCase();
      if (lower === 'patel' || lower === 'cardiology' || lower === 'cardio') {
        setDoctorType('Dr. Patel - Cardio');
      } else if (lower === 'urgent' || lower === 'emergency') {
        setDoctorType('Urgent Care');
      } else if (lower === 'sharma' || lower === 'general' || lower === 'medicine') {
        setDoctorType('Dr. Sharma - General');
      } else if (lower === 'diabetology' || lower === 'sugar') {
        setDoctorType('Dr. Sharma - Diabetology');
      } else if (lower === 'orthopedic' || lower === 'bone') {
        setDoctorType('Dr. Sharma - Orthopedics');
      } else if (lower === 'dental' || lower === 'dentistry') {
        setDoctorType('Dr. Sharma - Dental Care');
      } else if (lower === 'pathology' || lower === 'lab' || lower === 'diagnostics') {
        setDoctorType('Diagnostic & Pathology Labs');
      } else if (['lite', 'smart', 'comprehensive'].includes(lower)) {
        setDoctorType('Dr. Sharma - General');
        setSymptoms(`Request for Health Checkup Package: ${lower.toUpperCase()}`);
      } else {
        setDoctorType('Dr. Sharma - General');
      }
      setShowForm(true);

      // Auto-scroll smooth to check-in form
      setTimeout(() => {
        formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 150);
    }
  }, [location.search, user]);

  // Pre-fill form with logged-in user data each time form opens manually
  const openForm = () => {
    setPatientName(user?.name || '');
    setPatientMobile(user?.mobile || '');
    setDoctorType('Dr. Sharma - General');
    setSymptoms('');
    setShowForm(true);
  };

  // Doctor Status Management
  const [doctorStatuses, setDoctorStatuses] = useState(() => {
    return JSON.parse(localStorage.getItem('clinic_doctor_statuses') || '{}');
  });

  useEffect(() => {
    const handleStorageChange = () => {
      setDoctorStatuses(JSON.parse(localStorage.getItem('clinic_doctor_statuses') || '{}'));
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const getDoctorStatus = (dept) => {
    let docKey = 'Dr. Sharma - General';
    if (dept === 'Dr. Patel - Cardio' || dept === 'Cardiology') docKey = 'Dr. Patel - Cardio';
    else if (dept === 'Urgent Care') docKey = 'Urgent Care';
    return doctorStatuses[docKey] || 'Active';
  };

  // Fetch user's appointments
  const fetchAppointments = useCallback(async () => {
    if (!user) return;
    try {
      const res = await fetch(`${API_BASE}?userId=${user.id}`);
      if (!res.ok) throw new Error('Fetch failed');
      const data = await res.json();
      setAppointments(data);
    } catch {
      // Fallback: load from user-specific cache and shared cache
      const cached = JSON.parse(localStorage.getItem('clinic_appointments_' + user.id) || '[]');
      const shared = JSON.parse(localStorage.getItem('clinic_shared_appointments') || '[]');
      const sharedUser = shared.filter(a => a.userId === user.id);

      // Merge and deduplicate by _id
      const map = new Map();
      [...sharedUser, ...cached].forEach(item => map.set(item._id, item));
      const merged = Array.from(map.values()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setAppointments(merged);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchAppointments();
    // Poll every 5 seconds for admin decisions
    const interval = setInterval(fetchAppointments, 5000);
    return () => clearInterval(interval);
  }, [fetchAppointments]);

  // Submit check-in request
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!patientName.trim() || !patientMobile.trim()) return;
    setSubmitting(true);

    const payload = {
      userId: user.id,
      userEmail: user.email,
      patientName: patientName.trim(),
      patientMobile: patientMobile.trim(),
      doctorType,
      symptoms: symptoms.trim()
    };

    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Submit failed');
      const newAppt = await res.json();
      setAppointments(prev => [newAppt, ...prev]);

      // Add to shared storage too
      const shared = JSON.parse(localStorage.getItem('clinic_shared_appointments') || '[]');
      const updatedShared = [newAppt, ...shared.filter(a => a._id !== newAppt._id)];
      localStorage.setItem('clinic_shared_appointments', JSON.stringify(updatedShared));

      setShowForm(false);
      playChime('success');

      if (window.Swal) {
        window.Swal.fire({
          icon: 'success',
          title: language === 'hi' ? 'अनुरोध सबमिट किया गया!' : 'Request Submitted!',
          text: language === 'hi' ? 'आपका चेक-इन अनुरोध स्वीकृति के लिए क्लीनिक एडमिन को भेज दिया गया है।' : 'Your check-in request has been sent to the clinic admin for approval.',
          confirmButtonColor: '#0284c7'
        });
      }
    } catch {
      // Offline fallback
      const mockAppt = {
        _id: 'appt_local_' + Date.now(),
        ...payload,
        status: 'pending',
        rejectionReason: '',
        seenByPatient: false,
        assignedToken: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      const updated = [mockAppt, ...appointments];
      setAppointments(updated);
      localStorage.setItem('clinic_appointments_' + user.id, JSON.stringify(updated));

      // Also append to shared key
      const shared = JSON.parse(localStorage.getItem('clinic_shared_appointments') || '[]');
      const updatedShared = [mockAppt, ...shared.filter(a => a._id !== mockAppt._id)];
      localStorage.setItem('clinic_shared_appointments', JSON.stringify(updatedShared));

      setShowForm(false);
      playChime('success');

      if (window.Swal) {
        window.Swal.fire({
          icon: 'success',
          title: language === 'hi' ? 'अनुरोध सबमिट किया गया (ऑफ़लाइन)!' : 'Request Submitted (Offline)',
          text: language === 'hi' ? 'आपका चेक-इन अनुरोध स्थानीय रूप से सहेज लिया गया है। सर्वर ऑनलाइन होने पर सिंक हो जाएगा।' : 'Your check-in request has been saved locally. It will sync when the server is online.',
          confirmButtonColor: '#0284c7'
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Get active queue item (after approval)
  const getActiveQueueItem = (appt) => {
    if (appt.status !== 'approved' || !appt.assignedToken) return null;
    return patients.find(p => p.token === appt.assignedToken && p.status !== 'Completed');
  };

  if (!user) {
    return (
      <div className="page-container" style={{ textAlign: 'center', padding: '3rem' }}>
        <h2>{language === 'hi' ? '⚠️ पहुंच अस्वीकृत' : '⚠️ Access Denied'}</h2>
        <p>{language === 'hi' ? 'कृपया मरीज डैशबोर्ड तक पहुँचने के लिए लॉगिन करें।' : 'Please login to access your patient dashboard.'}</p>
      </div>
    );
  }

  // Separate appointments by status
  const pendingAppts = appointments.filter(a => a.status === 'pending');
  const activeApprovedAppts = appointments.filter(a => a.status === 'approved' && a.assignedToken && getActiveQueueItem(a));
  const hasActiveTickets = pendingAppts.length > 0 || activeApprovedAppts.length > 0;

  return (
    <div className="patient-layout-full">
      <PatientSidebar />
      <div className="patient-main-content-full">
      
      {/* Dashboard Greeting Header */}
      <div className="dashboard-header" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="dashboard-title">👋 {t('dashboard_greeting')}, {user.name}!</h1>
          <p className="checkin-subtitle">{t('dashboard_welcome')}</p>
        </div>
      </div>

      {/* === CHECK-IN BUTTON or FORM === */}
      {hasActiveTickets && !showForm ? (
        /* DOTTED CARD (Displayed when patient has active visit request but form is collapsed) */
        <div style={{
          maxWidth: '500px',
          margin: '0 auto',
          textAlign: 'center',
          padding: '3rem 2rem',
          borderRadius: '20px',
          border: '2px dashed rgba(2, 132, 199, 0.2)',
          background: 'rgba(2, 132, 199, 0.02)',
          cursor: 'pointer',
          transition: 'all 0.3s ease'
        }}
          onClick={() => setShowForm(true)}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'rgba(2, 132, 199, 0.4)';
            e.currentTarget.style.background = 'rgba(2, 132, 199, 0.05)';
            e.currentTarget.style.transform = 'translateY(-2px)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(2, 132, 199, 0.2)';
            e.currentTarget.style.background = 'rgba(2, 132, 199, 0.02)';
            e.currentTarget.style.transform = 'translateY(0)';
          }}
        >
          <div style={{
            width: '70px', height: '70px', borderRadius: '50%',
            background: 'linear-gradient(135deg, #0284c7, #0ea5e9)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 1.25rem',
            boxShadow: '0 8px 24px rgba(2, 132, 199, 0.25)'
          }}>
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </div>
          <h3 style={{ margin: '0 0 0.5rem', fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-primary)' }}>
            {t('dashboard_card_title')}
          </h3>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
            {t('dashboard_card_desc')}
          </p>
        </div>
      ) : (
        /* CHECK-IN FORM (Displayed directly if no active tickets, or expanded) */
        <div ref={formRef} className="checkin-container" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div className="checkin-header">
            <h2 className="checkin-title">🏥 {t('checkin_title')}</h2>
            <p className="checkin-subtitle">{t('checkin_subtitle')}</p>
          </div>

          <form onSubmit={handleSubmit} className="checkin-form">
            <div>
              <label className="form-label">{t('label_name')}</label>
              <input
                type="text"
                className="input-field"
                placeholder={t('placeholder_name')}
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                required
              />
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                {language === 'hi' 
                  ? '💡 आप परिवार के सदस्य के लिए चेक-इन करने के लिए नाम बदल सकते हैं।' 
                  : '💡 You can change the name to check-in for a family member.'}
              </p>
            </div>

            <div>
              <label className="form-label">{t('label_phone')}</label>
              <input
                type="tel"
                className="input-field"
                placeholder={t('placeholder_phone')}
                value={patientMobile}
                onChange={(e) => setPatientMobile(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="form-label">{t('label_type')}</label>
              <select
                className="input-field"
                value={doctorType}
                onChange={(e) => setDoctorType(e.target.value)}
              >
                <option value="Dr. Sharma - General">🩺 {t('type_general')}</option>
                <option value="Dr. Patel - Cardio">❤️ {t('type_followup')}</option>
                <option value="Urgent Care">🚑 {t('type_urgent')}</option>
                <option value="Dr. Sharma - Diabetology">🍬 {language === 'hi' ? 'डॉ. शर्मा - मधुमेह रोग' : 'Dr. Sharma - Diabetology & Endo'}</option>
                <option value="Dr. Sharma - Orthopedics">🦴 {language === 'hi' ? 'डॉ. शर्मा - अस्थि रोग' : 'Dr. Sharma - Orthopedics & Joints'}</option>
                <option value="Dr. Sharma - Dental Care">🦷 {language === 'hi' ? 'डॉ. शर्मा - दंत चिकित्सा' : 'Dr. Sharma - Dentistry & Hygiene'}</option>
                <option value="Diagnostic & Pathology Labs">🧪 {language === 'hi' ? 'प्रयोगशाला और निदान' : 'Diagnostic & Pathology Labs'}</option>
              </select>
              <SpecialtyIconPreview type={doctorType} />

              {/* Status Warning Notice */}
              {getDoctorStatus(doctorType) !== 'Active' && (
                <div style={{
                  marginTop: '0.5rem',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '8px',
                  fontSize: '0.8rem',
                  fontWeight: '700',
                  background: getDoctorStatus(doctorType) === 'On Break' ? 'rgba(245, 158, 11, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                  border: getDoctorStatus(doctorType) === 'On Break' ? '1px solid rgba(245, 158, 11, 0.2)' : '1px solid rgba(239, 68, 68, 0.2)',
                  color: getDoctorStatus(doctorType) === 'On Break' ? '#b45309' : '#b91c1c'
                }}>
                  {getDoctorStatus(doctorType) === 'On Break' 
                    ? (language === 'hi' ? '☕ नोट: डॉक्टर अभी ब्रेक पर हैं। प्रतीक्षा समय सामान्य से अधिक हो सकता है।' : '☕ Note: This doctor is currently on break. Wait times may be longer than usual.') 
                    : (language === 'hi' ? '🚪 नोट: डॉक्टर अभी ऑफ़लाइन हैं। परामर्श रोक दिए गए हैं।' : '🚪 Note: This doctor is currently offline. Consultations are paused.')}
                </div>
              )}
            </div>

            <div>
              <label className="form-label">
                {t('label_complaint')} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '400' }}>({language === 'hi' ? 'वैकल्पिक' : 'Optional'})</span>
              </label>
              <textarea
                className="input-field textarea-field"
                placeholder={t('placeholder_complaint')}
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
              />
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
              {hasActiveTickets && (
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    borderRadius: '12px',
                    border: '1.5px solid var(--border-color)',
                    background: 'transparent',
                    color: 'var(--text-secondary)',
                    fontWeight: '700',
                    fontSize: '0.95rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--text-secondary)'}
                  onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border-color)'}
                >
                  {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
              )}
              <button type="submit" disabled={submitting} className="btn-primary" style={{ flex: 2 }}>
                {submitting 
                  ? (language === 'hi' ? 'सबमिट किया जा रहा है...' : 'Submitting...') 
                  : (language === 'hi' ? '🏥 अभी चेक-इन करें' : '🏥 Check In Now')}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Loading state: Skeleton Cards */}
      {loading && appointments.length === 0 && (
        <div style={{ maxWidth: '600px', margin: '2rem auto' }}>
          <div className="skeleton-card">
            <div className="skeleton-box skeleton-title" style={{ width: '40%' }}></div>
            <div className="skeleton-box skeleton-text" style={{ width: '80%' }}></div>
            <div className="skeleton-box skeleton-text" style={{ width: '90%' }}></div>
            <div className="skeleton-box skeleton-text" style={{ width: '60%' }}></div>
          </div>
          <div className="skeleton-card">
            <div className="skeleton-box skeleton-title" style={{ width: '30%' }}></div>
            <div className="skeleton-box skeleton-text" style={{ width: '85%' }}></div>
            <div className="skeleton-box skeleton-text" style={{ width: '70%' }}></div>
          </div>
        </div>
      )}

      {/* Digital Prescription Receipt Modal */}
      {viewRxPatient && (
        <PatientPrescriptionModal
          patient={viewRxPatient}
          onClose={() => setViewRxPatient(null)}
        />
      )}
      </div>
    </div>
  );
}
