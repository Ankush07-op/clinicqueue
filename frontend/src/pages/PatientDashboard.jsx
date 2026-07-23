import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useQueue } from '../context/QueueContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

import PatientSidebar from '../components/PatientSidebar';
import PatientPrescriptionModal from '../components/PatientPrescriptionModal';

const API_BASE = 'http://localhost:5000/api/appointments';

export default function PatientDashboard() {
  const { patients, getWaitTimeForPatient } = useQueue();
  const { user } = useAuth();
  const { t } = useLanguage();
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

      if (window.Swal) {
        window.Swal.fire({
          icon: 'success',
          title: 'Request Submitted!',
          text: 'Your check-in request has been sent to the clinic admin for approval.',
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

      if (window.Swal) {
        window.Swal.fire({
          icon: 'success',
          title: 'Request Submitted (Offline)',
          text: 'Your check-in request has been saved locally. It will sync when the server is online.',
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
        <h2>⚠️ Access Denied</h2>
        <p>Please login to access your patient dashboard.</p>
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
          <h1 className="dashboard-title">👋 Hello, {user.name}!</h1>
          <p className="checkin-subtitle">Welcome to your personal patient portal.</p>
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
            Check for another visit
          </h3>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
            Request an appointment by filling a quick check-in form. You can also check-in on behalf of a family member.
          </p>
        </div>
      ) : (
        /* CHECK-IN FORM (Displayed directly if no active tickets, or expanded) */
        <div ref={formRef} className="checkin-container" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div className="checkin-header">
            <h2 className="checkin-title">🏥 Register for Visit</h2>
            <p className="checkin-subtitle">Fill in the visit details to join the active queue.</p>
          </div>

          <form onSubmit={handleSubmit} className="checkin-form">
            <div>
              <label className="form-label">{t('label_name')}</label>
              <input
                type="text"
                className="input-field"
                placeholder="Enter patient's full name"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                required
              />
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                💡 You can change the name to check-in for a family member.
              </p>
            </div>

            <div>
              <label className="form-label">{t('label_phone')}</label>
              <input
                type="tel"
                className="input-field"
                placeholder="Enter patient's mobile number"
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
                <option value="Dr. Sharma - General">🩺 Dr. Sharma - General Medicine</option>
                <option value="Dr. Patel - Cardio">❤️ Dr. Patel - Cardiology & Heart Care</option>
                <option value="Urgent Care">🚑 Urgent & Emergency Care</option>
                <option value="Dr. Sharma - Diabetology">🍬 Dr. Sharma - Diabetology & Endo</option>
                <option value="Dr. Sharma - Orthopedics">🦴 Dr. Sharma - Orthopedics & Joints</option>
                <option value="Dr. Sharma - Dental Care">🦷 Dr. Sharma - Dentistry & Hygiene</option>
                <option value="Diagnostic & Pathology Labs">🧪 Diagnostic & Pathology Labs</option>
              </select>
            </div>

            <div>
              <label className="form-label">
                {t('label_complaint')} <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: '400' }}>(Optional)</span>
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
                  Cancel
                </button>
              )}
              <button type="submit" disabled={submitting} className="btn-primary" style={{ flex: 2 }}>
                {submitting ? 'Submitting...' : '🏥 Check In Now'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Loading state */}
      {loading && appointments.length === 0 && (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>Loading your appointments...</p>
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
