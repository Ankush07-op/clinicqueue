import { useState, useEffect, useCallback } from 'react';
import { useQueue } from '../context/QueueContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

const API_BASE = 'http://localhost:5000/api/appointments';

export default function PatientDashboard() {
  const { patients, getWaitTimeForPatient } = useQueue();
  const { user } = useAuth();
  const { t } = useLanguage();

  // UI State
  const [showForm, setShowForm] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form fields — editable so user can check-in for family members
  const [patientName, setPatientName] = useState('');
  const [patientMobile, setPatientMobile] = useState('');
  const [doctorType, setDoctorType] = useState('Dr. Sharma - General');
  const [symptoms, setSymptoms] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Pre-fill form with logged-in user data each time form opens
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
      // Fallback: load from localStorage
      const cached = JSON.parse(localStorage.getItem('clinic_appointments_' + user.id) || '[]');
      setAppointments(cached);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchAppointments();
    // Poll every 10 seconds for admin decisions
    const interval = setInterval(fetchAppointments, 10000);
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

  return (
    <div className="page-container dashboard-container">
      
      {/* Dashboard Greeting Header */}
      <div className="dashboard-header" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="dashboard-title">👋 Hello, {user.name}!</h1>
          <p className="checkin-subtitle">Welcome to your personal patient portal.</p>
        </div>
      </div>




      {/* === PENDING REQUESTS === */}
      {pendingAppts.length > 0 && (
        <div style={{ marginBottom: '2rem' }}>
          <h2 style={{ fontSize: '1.15rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '1rem' }}>
            ⏳ Pending Requests
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {pendingAppts.map(appt => (
              <div key={appt._id} style={{
                padding: '1.5rem',
                borderRadius: '16px',
                border: '2px solid rgba(234, 179, 8, 0.25)',
                background: 'rgba(234, 179, 8, 0.04)',
                display: 'flex',
                alignItems: 'center',
                gap: '1rem',
                flexWrap: 'wrap'
              }}>
                {/* Pulsing dot */}
                <div style={{
                  width: '12px', height: '12px', borderRadius: '50%',
                  background: '#eab308',
                  boxShadow: '0 0 0 0 rgba(234, 179, 8, 0.4)',
                  animation: 'pulse 2s infinite',
                  flexShrink: 0
                }}></div>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontWeight: '700', color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                    {appt.patientName} — {appt.doctorType}
                  </p>
                  <p style={{ margin: '0.25rem 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                    Submitted {new Date(appt.createdAt).toLocaleString()} • Awaiting admin approval
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* === ACTIVE QUEUE TICKETS (for approved appointments currently in queue) === */}
      {appointments.filter(a => a.status === 'approved' && a.assignedToken).map(appt => {
        const queueItem = getActiveQueueItem(appt);
        if (!queueItem) return null;

        const patientsAhead = patients.filter(p =>
          p.encounterType === queueItem.encounterType &&
          p.status === 'Waiting' &&
          new Date(p.checkInTime) < new Date(queueItem.checkInTime)
        ).length;

        return (
          <div key={appt._id} style={{ maxWidth: '600px', margin: '0 auto 2rem', }}>
            <div className="checkin-header" style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <h2 className="checkin-title">{t('patient_dashboard_title')}</h2>
              <p className="checkin-subtitle">{t('patient_dashboard_subtitle')}</p>
            </div>

            <div className="success-box" style={{
              background: 'rgba(255, 255, 255, 0.8)',
              border: '1.5px solid var(--border-color)',
              borderLeft: queueItem.status === 'In Progress' ? '6px solid var(--status-progress)' : '6px solid var(--status-waiting)',
              padding: '2.5rem',
              borderRadius: '20px',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>
                {queueItem.status === 'In Progress' ? '🩺' : '⏳'}
              </div>

              <p style={{ fontSize: '1.1rem', color: 'var(--text-secondary)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold' }}>
                {queueItem.status === 'In Progress' ? '🟢 Now Serving' : '⏳ In Queue'}
              </p>

              <h3 style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--text-primary)', margin: '0.5rem 0' }}>
                #{queueItem.token}
              </h3>

              <div style={{ margin: '1.5rem 0', padding: '1rem', background: 'rgba(15, 23, 42, 0.03)', borderRadius: '12px' }}>
                <p style={{ margin: '0.25rem 0', fontSize: '1.05rem', color: 'var(--text-primary)', fontWeight: '600' }}>
                  👨‍⚕️ {queueItem.encounterType}
                </p>
                <p style={{ margin: '0.25rem 0', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
                  👤 Patient: {appt.patientName}
                </p>
              </div>

              <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.5rem', marginTop: '1.5rem' }}>
                <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>
                  {t('label_estimated_wait')}
                </p>
                <h4 style={{
                  fontSize: '1.6rem',
                  fontWeight: '800',
                  color: queueItem.status === 'In Progress' ? 'var(--status-progress)' : 'var(--status-waiting)'
                }}>
                  {queueItem.status === 'In Progress'
                    ? t('immediate_visit')
                    : `${getWaitTimeForPatient(queueItem.id)} ${t('mins_label')}`}
                </h4>
              </div>

              {queueItem.status === 'Waiting' && (
                <div style={{
                  marginTop: '1.5rem',
                  padding: '1.25rem',
                  background: 'rgba(2, 132, 199, 0.05)',
                  border: '1.5px solid rgba(2, 132, 199, 0.1)',
                  borderRadius: '16px',
                  textAlign: 'left'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                    <span style={{ fontSize: '1.35rem' }}>👥</span>
                    <div>
                      <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                        {t('label_patients_ahead')}
                      </p>
                      <p style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: 'var(--primary-dark)' }}>
                        {patientsAhead === 0 ? t('label_you_are_next') : `${patientsAhead} patients`}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* === CHECK-IN BUTTON or FORM === */}
      {!showForm ? (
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
          onClick={openForm}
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
            Check In for Visit
          </h3>
          <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
            Request an appointment by filling a quick check-in form. You can also check-in on behalf of a family member.
          </p>
        </div>
      ) : (
        /* CHECK-IN FORM */
        <div className="checkin-container" style={{ maxWidth: '600px', margin: '0 auto' }}>
          <div className="checkin-header">
            <h2 className="checkin-title">🏥 Check-In Form</h2>
            <p className="checkin-subtitle">Fill in the visit details. Your request will be sent to the admin for approval.</p>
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
                <option value="Dr. Sharma - General">{t('type_general')}</option>
                <option value="Dr. Patel - Cardio">{t('type_followup')}</option>
                <option value="Urgent Care">{t('type_urgent')}</option>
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

            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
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
    </div>
  );
}
