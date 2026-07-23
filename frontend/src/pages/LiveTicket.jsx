import { useState, useEffect, useCallback } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useQueue } from '../context/QueueContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

import PatientSidebar from '../components/PatientSidebar';

const API_BASE = 'http://localhost:5000/api/appointments';

export default function LiveTicket() {
  const { patients, getWaitTimeForPatient } = useQueue();
  const { user } = useAuth();
  const { t } = useLanguage();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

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
    const interval = setInterval(fetchAppointments, 5000);
    return () => clearInterval(interval);
  }, [fetchAppointments]);

  // Get active queue item (after approval)
  const getActiveQueueItem = (appt) => {
    if (appt.status !== 'approved' || !appt.assignedToken) return null;
    return patients.find(p => p.token === appt.assignedToken && p.status !== 'Completed');
  };

  if (!user) {
    return <Navigate to="/login" replace />;
  }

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

      <div style={{ animation: 'fadeIn 0.3s ease' }}>
        {/* Header */}
        <div className="checkin-header" style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <h2 className="checkin-title">{t('patient_dashboard_title')}</h2>
          <p className="checkin-subtitle">{t('patient_dashboard_subtitle')}</p>
        </div>

        {/* Pending requests */}
        {pendingAppts.length > 0 && (
          <div style={{ marginBottom: '2rem', maxWidth: '600px', margin: '0 auto 2rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '1.15rem' }}>
              ⏳ Pending Approval Requests
            </h3>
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

        {/* Approved live tickets */}
        {activeApprovedAppts.map(appt => {
          const queueItem = getActiveQueueItem(appt);
          if (!queueItem) return null;

          const patientsAhead = patients.filter(p =>
            p.encounterType === queueItem.encounterType &&
            p.status === 'Waiting' &&
            new Date(p.checkInTime) < new Date(queueItem.checkInTime)
          ).length;

          return (
            <div key={appt._id} style={{ maxWidth: '600px', margin: '0 auto 2rem' }}>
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

        {/* Empty state when no live tickets or pending requests */}
        {!hasActiveTickets && (
          <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center', padding: '4rem 1.5rem', background: 'rgba(255, 255, 255, 0.7)', borderRadius: '20px', border: '1px solid var(--border-color)', boxShadow: '0 4px 16px rgba(0, 0, 0, 0.02)' }}>
            <div style={{ fontSize: '3.5rem', marginBottom: '1.5rem' }}>🎫</div>
            <h3 style={{ fontSize: '1.4rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '0.75rem' }}>No Active Live Ticket</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: '2rem', maxWidth: '400px', margin: '0 auto 2rem', lineHeight: '1.5' }}>
              You don't have any pending or approved visit registrations at the moment. Join the clinic queue by checking in first.
            </p>
            <Link to="/patient-dashboard" style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#0f172a',
              color: '#ffffff',
              padding: '0.75rem 1.5rem',
              borderRadius: '12px',
              fontSize: '0.95rem',
              fontWeight: '700',
              textDecoration: 'none',
              boxShadow: '0 4px 12px rgba(15, 23, 42, 0.15)',
              cursor: 'pointer',
              transition: 'all 0.2s ease'
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#1e293b'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = '#0f172a'; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              🏥 Register for Visit
            </Link>
          </div>
        )}
      </div>

      {loading && appointments.length === 0 && (
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>Loading live ticket status...</p>
      )}
      </div>
    </div>
  );
}
