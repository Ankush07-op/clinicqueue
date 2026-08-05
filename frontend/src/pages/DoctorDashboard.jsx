import { useState, useEffect, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { useQueue } from '../context/QueueContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import PatientPrescriptionModal from '../components/PatientPrescriptionModal.jsx';
import { playChime } from '../utils/chime';

const APPT_API = 'http://localhost:5000/api/appointments';

export default function DoctorDashboard() {
  const { 
    patients, updatePatientStatus, getAverageWaitTime, 
    getWaitTimeForPatient, fetchPatients, addPatient, 
    toggleEmergency, savePrescription 
  } = useQueue();
  const { t } = useLanguage();
  const { user } = useAuth();

  // State for prescription entry modal
  const [selectedPrescriptionPatient, setSelectedPrescriptionPatient] = useState(null);
  const [rxDiagnosis, setRxDiagnosis] = useState('');
  const [rxMedName, setRxMedName] = useState('');
  const [rxDosage, setRxDosage] = useState('');
  const [rxFollowUp, setRxFollowUp] = useState('');
  const [viewPrescriptionPatient, setViewPrescriptionPatient] = useState(null);

  // Persist privacy mode setting across navigation and page refreshes
  const [privacyMode, setPrivacyMode] = useState(() => {
    const saved = localStorage.getItem('clinic_privacy_mode');
    return saved !== null ? JSON.parse(saved) : true; // Defaults to Privacy ON
  });
  const [filter, setFilter] = useState('All');
  const [activeTab, setActiveTab] = useState('queue'); // 'queue' or 'analytics'

  // Doctor Status Management
  const [doctorStatuses, setDoctorStatuses] = useState(() => {
    const saved = localStorage.getItem('clinic_doctor_statuses');
    return saved ? JSON.parse(saved) : {
      'Dr. Sharma - General': 'Active',
      'Dr. Patel - Cardio': 'Active',
      'Urgent Care': 'Active'
    };
  });
  const [selectedDoctorForStatus, setSelectedDoctorForStatus] = useState('Dr. Sharma - General');

  useEffect(() => {
    if (user && user.role === 'doctor' && user.specialty) {
      setSelectedDoctorForStatus(user.specialty);
    }
  }, [user]);

  const handleStatusChange = (doctor, newStatus) => {
    const updated = { ...doctorStatuses, [doctor]: newStatus };
    setDoctorStatuses(updated);
    localStorage.setItem('clinic_doctor_statuses', JSON.stringify(updated));
    
    // Also save custom event to notify other open tabs immediately
    window.dispatchEvent(new Event('storage'));

    if (window.Swal) {
      const Toast = window.Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true
      });
      Toast.fire({
        icon: 'success',
        title: `${doctor} status set to ${newStatus}`
      });
    }
  };

  // Appointment requests state
  const [pendingAppointments, setPendingAppointments] = useState([]);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    localStorage.setItem('clinic_privacy_mode', JSON.stringify(privacyMode));
  }, [privacyMode]);

  // Fetch pending appointments
  const fetchPendingAppointments = useCallback(async () => {
    try {
      const res = await fetch(`${APPT_API}?status=pending`);
      if (!res.ok) throw new Error('Fetch failed');
      const data = await res.json();
      setPendingAppointments(data);
    } catch {
      // Offline / LocalStorage fallback
      console.warn('⚠️ Could not fetch pending appointments from API, reading local fallback');
      const shared = JSON.parse(localStorage.getItem('clinic_shared_appointments') || '[]');
      const pending = shared.filter(a => a.status === 'pending');
      setPendingAppointments(pending);
    }
  }, []);

  useEffect(() => {
    fetchPendingAppointments();
    // Poll every 5 seconds for new requests
    const interval = setInterval(fetchPendingAppointments, 5000);
    return () => clearInterval(interval);
  }, [fetchPendingAppointments]);

  // If user is not logged in, redirect to login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If logged-in user is not a doctor, redirect to their dashboard portal
  if (user.role !== 'doctor') {
    return <Navigate to="/patient-dashboard" replace />;
  }

  const doctorSpecialty = user.specialty || '';
  const myPatients = patients.filter(p => p.encounterType === doctorSpecialty);

  const waitingPatients = myPatients.filter((p) => p.status === 'Waiting');
  const inProgressPatients = myPatients.filter((p) => p.status === 'In Progress');
  const completedPatients = myPatients.filter((p) => p.status === 'Completed');

  const handleUpdateStatus = (patientId, patientToken, nextStatus) => {
    updatePatientStatus(patientId, nextStatus);
    playChime('success');

    if (window.Swal) {
      const Toast = window.Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2500,
        timerProgressBar: true
      });
      Toast.fire({
        icon: 'success',
        title: nextStatus === 'In Progress'
          ? `Consultation started for Token #${patientToken}`
          : `Consultation completed for Token #${patientToken}`
      });
    }
  };

  // Approve appointment
  const handleApprove = async (apptId, patientName) => {
    setProcessingId(apptId);
    try {
      const res = await fetch(`${APPT_API}/${apptId}/approve`, { method: 'PUT' });
      if (!res.ok) throw new Error('Approve failed');
      const data = await res.json();

      const assignedToken = data.appointment?.assignedToken || data.assignedToken;

      // Remove from pending list
      setPendingAppointments(prev => prev.filter(a => a._id !== apptId));

      // Update shared localStorage if exists
      const shared = JSON.parse(localStorage.getItem('clinic_shared_appointments') || '[]');
      const updatedShared = shared.map(a => a._id === apptId ? { ...a, status: 'approved', assignedToken } : a);
      localStorage.setItem('clinic_shared_appointments', JSON.stringify(updatedShared));

      fetchPatients();
      playChime('success');

      if (window.Swal) {
        window.Swal.fire({
          icon: 'success',
          title: 'Appointment Approved!',
          html: `<strong>${patientName}</strong> has been added to the active queue with Token <strong>#${assignedToken || '?'}</strong>.`,
          confirmButtonColor: '#059669'
        });
      }
    } catch {
      // Offline fallback
      const apptToApprove = pendingAppointments.find(a => a._id === apptId);
      let assignedToken = '?';
      if (apptToApprove) {
        const added = await addPatient({
          name: apptToApprove.patientName,
          phone: apptToApprove.patientMobile,
          encounterType: apptToApprove.doctorType,
          complaint: apptToApprove.symptoms || apptToApprove.doctorType
        });
        assignedToken = added.token;
      }

      setPendingAppointments(prev => prev.filter(a => a._id !== apptId));

      const shared = JSON.parse(localStorage.getItem('clinic_shared_appointments') || '[]');
      const updatedShared = shared.map(a => a._id === apptId ? { ...a, status: 'approved', assignedToken } : a);
      localStorage.setItem('clinic_shared_appointments', JSON.stringify(updatedShared));
      playChime('success');

      if (window.Swal) {
        window.Swal.fire({
          icon: 'success',
          title: 'Appointment Approved (Offline)!',
          html: `<strong>${patientName}</strong> has been added to the active queue with Token <strong>#${assignedToken}</strong>.`,
          confirmButtonColor: '#059669'
        });
      }
    } finally {
      setProcessingId(null);
    }
  };

  // Reject appointment
  const handleReject = async (apptId, patientName) => {
    if (!window.Swal) return;

    const { value: reason, isConfirmed } = await window.Swal.fire({
      title: 'Reject Appointment',
      html: `Reject appointment for <strong>${patientName}</strong>?<br><br>Please provide a reason:`,
      input: 'textarea',
      inputPlaceholder: 'e.g., Doctor not available today, schedule full...',
      showCancelButton: true,
      confirmButtonText: 'Reject',
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#64748b',
      inputValidator: (value) => {
        if (!value || !value.trim()) return 'Please provide a rejection reason.';
      }
    });

    if (!isConfirmed) return;

    setProcessingId(apptId);
    try {
      const res = await fetch(`${APPT_API}/${apptId}/reject`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: reason.trim() })
      });
      if (!res.ok) throw new Error('Reject failed');

      setPendingAppointments(prev => prev.filter(a => a._id !== apptId));

      const shared = JSON.parse(localStorage.getItem('clinic_shared_appointments') || '[]');
      const updatedShared = shared.map(a => a._id === apptId ? { ...a, status: 'rejected', rejectionReason: reason.trim() } : a);
      localStorage.setItem('clinic_shared_appointments', JSON.stringify(updatedShared));

      const Toast = window.Swal.mixin({ toast: true, position: 'top-end', showConfirmButton: false, timer: 2500, timerProgressBar: true });
      Toast.fire({ icon: 'info', title: `Appointment for ${patientName} rejected` });
    } catch {
      setPendingAppointments(prev => prev.filter(a => a._id !== apptId));
      const shared = JSON.parse(localStorage.getItem('clinic_shared_appointments') || '[]');
      const updatedShared = shared.map(a => a._id === apptId ? { ...a, status: 'rejected', rejectionReason: reason.trim() } : a);
      localStorage.setItem('clinic_shared_appointments', JSON.stringify(updatedShared));
    } finally {
      setProcessingId(null);
    }
  };

  const formatTime = (isoString) => {
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const maskName = (fullName) => {
    if (!fullName) return '';
    return fullName.trim().split(/\s+/).map((n) => n ? `${n[0]}.` : '').join(' ');
  };

  const maskPhone = (phone) => {
    if (!phone) return 'N/A';
    return '******' + phone.slice(-4);
  };

  // Status priority for sorting (In Progress -> Waiting -> Completed at bottom)
  const statusPriority = {
    'In Progress': 1,
    'Waiting': 2,
    'Completed': 3
  };

  // Filter and sort patients list based on dropdown selection
  const getFilteredPatients = () => {
    switch (filter) {
      case 'In Progress':
        return myPatients.filter(p => p.status === 'In Progress');
      case 'Waiting':
        return myPatients.filter(p => p.status === 'Waiting');
      case 'Completed':
        return myPatients.filter(p => p.status === 'Completed');
      case 'Avg Wait':
        return myPatients
          .filter(p => p.status === 'Waiting')
          .sort((a, b) => getWaitTimeForPatient(a.id) - getWaitTimeForPatient(b.id));
      case 'All':
      default:
        return [...myPatients].sort((a, b) => {
          const pA = statusPriority[a.status] || 99;
          const pB = statusPriority[b.status] || 99;
          if (pA !== pB) return pA - pB;

          // If both are Waiting, Emergency tokens come first
          if (a.status === 'Waiting' && b.status === 'Waiting') {
            if (a.isEmergency && !b.isEmergency) return -1;
            if (!a.isEmergency && b.isEmergency) return 1;
          }
          return (a.token || 0) - (b.token || 0);
        });
    }
  };

  const filteredPatients = getFilteredPatients();

  return (
    <div className="page-container dashboard-container">

      {/* Header with Privacy Toggle and Doctor Status Config */}
      <div className="dashboard-header" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'stretch', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <h1 className="dashboard-title" style={{ margin: 0 }}>🩺 {t('nav_doctor_dashboard') || 'Doctor Dashboard'}</h1>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => {
                const nextMode = !privacyMode;
                setPrivacyMode(nextMode);
                if (window.Swal) {
                  const Toast = window.Swal.mixin({
                    toast: true,
                    position: 'top-end',
                    showConfirmButton: false,
                    timer: 2000,
                    timerProgressBar: true
                  });
                  Toast.fire({
                    icon: 'info',
                    title: nextMode ? 'Privacy Mode Activated' : 'Privacy Mode Deactivated'
                  });
                }
              }}
              className="privacy-btn"
              style={{ 
                backgroundColor: privacyMode ? '#10b981' : '#ef4444',
                color: '#ffffff',
                padding: '0.5rem 1.1rem',
                borderRadius: '12px',
                border: 'none',
                fontWeight: '700',
                fontSize: '0.85rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                transition: 'all 0.2s ease'
              }}
            >
              {privacyMode ? '🔒 ' + (t('privacy_on') || 'Privacy Mode: ON') : '🔓 ' + (t('privacy_off') || 'Privacy Mode: OFF')}
            </button>
          </div>
        </div>

        {/* Doctor Status Configuration Panel */}
        <div style={{
          padding: '1.25rem',
          background: 'rgba(15, 23, 42, 0.03)',
          border: '1.5px solid var(--border-color)',
          borderRadius: '16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <span style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-primary)' }}>Set Availability Status:</span>
            <span style={{
              background: 'rgba(2, 132, 199, 0.08)',
              color: 'var(--primary-dark)',
              padding: '0.4rem 0.75rem',
              borderRadius: '8px',
              fontSize: '0.85rem',
              fontWeight: '800',
              border: '1px solid rgba(2, 132, 199, 0.15)'
            }}>{selectedDoctorForStatus}</span>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            {['Active', 'On Break', 'Offline'].map((status) => {
              const currentStatus = doctorStatuses[selectedDoctorForStatus] || 'Active';
              const isActive = currentStatus === status;
              let bg = '#e2e8f0';
              let fg = 'var(--text-secondary)';
              if (isActive) {
                if (status === 'Active') { bg = '#10b981'; fg = '#ffffff'; }
                else if (status === 'On Break') { bg = '#f59e0b'; fg = '#ffffff'; }
                else { bg = '#ef4444'; fg = '#ffffff'; }
              }

              return (
                <button
                  key={status}
                  onClick={() => handleStatusChange(selectedDoctorForStatus, status)}
                  style={{
                    padding: '0.4rem 0.9rem',
                    borderRadius: '8px',
                    border: 'none',
                    fontWeight: '700',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    background: bg,
                    color: fg,
                    transition: 'all 0.15s ease'
                  }}
                >
                  {status === 'Active' ? '🟢 Active' : status === 'On Break' ? '🟡 On Break' : '🔴 Offline'}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tab Navigation Menu */}
      <div style={{
        display: 'flex',
        gap: '0.5rem',
        borderBottom: '2px solid var(--border-color)',
        marginBottom: '2rem',
        paddingBottom: '0rem'
      }}>
        <button
          onClick={() => setActiveTab('queue')}
          style={{
            padding: '0.85rem 1.5rem',
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'queue' ? '3px solid var(--primary)' : '3px solid transparent',
            color: activeTab === 'queue' ? 'var(--primary-dark)' : 'var(--text-secondary)',
            fontWeight: '800',
            fontSize: '0.92rem',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          📋 Queue Management
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          style={{
            padding: '0.85rem 1.5rem',
            background: 'transparent',
            border: 'none',
            borderBottom: activeTab === 'analytics' ? '3px solid var(--primary)' : '3px solid transparent',
            color: activeTab === 'analytics' ? 'var(--primary-dark)' : 'var(--text-secondary)',
            fontWeight: '800',
            fontSize: '0.92rem',
            cursor: 'pointer',
            transition: 'all 0.15s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}
        >
          📊 Analytics & Charts
        </button>
      </div>

      {/* ======= PENDING APPOINTMENT REQUESTS SECTION ======= */}
      {activeTab === 'queue' && user.role === 'admin' && pendingAppointments.length > 0 && (
        <div style={{
          marginBottom: '2.5rem',
          padding: '1.5rem',
          borderRadius: '20px',
          border: '2px solid rgba(234, 179, 8, 0.2)',
          background: 'rgba(234, 179, 8, 0.03)'
        }}>
          <h2 style={{
            margin: '0 0 1.25rem',
            fontSize: '1.15rem',
            fontWeight: '800',
            color: 'var(--text-primary)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem'
          }}>
            📋 Pending Check-In Requests
            <span style={{
              background: '#eab308',
              color: '#fff',
              fontSize: '0.75rem',
              fontWeight: '800',
              padding: '0.2rem 0.6rem',
              borderRadius: '20px',
              minWidth: '22px',
              textAlign: 'center',
              animation: 'pulse 2s infinite'
            }}>{pendingAppointments.length}</span>
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {pendingAppointments.map(appt => (
              <div key={appt._id} style={{
                padding: '1.25rem',
                borderRadius: '16px',
                border: '1.5px solid var(--border-color)',
                background: 'rgba(255, 255, 255, 0.85)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem',
                transition: 'box-shadow 0.2s ease',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)'
              }}>
                {/* Patient Info */}
                <div style={{ flex: 1, minWidth: '200px' }}>
                  <p style={{ margin: 0, fontWeight: '800', fontSize: '1rem', color: 'var(--text-primary)' }}>
                    👤 {privacyMode ? maskName(appt.patientName) : appt.patientName}
                  </p>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', marginTop: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    <p style={{ margin: 0 }}>📞 {privacyMode ? maskPhone(appt.patientMobile) : appt.patientMobile}</p>
                    <p style={{ margin: 0 }}>👨‍⚕️ {appt.doctorType}</p>
                    {appt.symptoms && (
                      <p style={{ margin: '0.2rem 0 0' }}>
                        📝 {privacyMode ? (
                          <span style={{
                            fontStyle: 'italic',
                            color: '#e11d48',
                            backgroundColor: 'rgba(225, 29, 72, 0.05)',
                            padding: '0.2rem 0.6rem',
                            borderRadius: '6px',
                            border: '1px solid rgba(225, 29, 72, 0.15)',
                            fontWeight: '600',
                            display: 'inline-block'
                          }}>
                            {t('privacy_hidden_label') || 'Hidden for privacy'}
                          </span>
                        ) : appt.symptoms}
                      </p>
                    )}
                    <p style={{ margin: '0.2rem 0 0', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      🕐 Requested: {new Date(appt.createdAt).toLocaleString()}
                    </p>
                    {appt.userEmail && (
                      <p style={{ margin: 0, fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        📧 By: {privacyMode ? '***@***.com' : appt.userEmail}
                      </p>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{ display: 'flex', gap: '0.75rem', flexShrink: 0 }}>
                  <button
                    onClick={() => handleApprove(appt._id, appt.patientName)}
                    disabled={processingId === appt._id}
                    style={{
                      padding: '0.5rem 1.1rem',
                      borderRadius: '10px',
                      border: 'none',
                      background: '#059669',
                      color: '#fff',
                      fontWeight: '700',
                      fontSize: '0.85rem',
                      cursor: processingId === appt._id ? 'wait' : 'pointer',
                      opacity: processingId === appt._id ? 0.6 : 1,
                      transition: 'all 0.2s ease',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem'
                    }}
                    onMouseEnter={(e) => { if (processingId !== appt._id) e.currentTarget.style.background = '#047857'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = '#059669'; }}
                  >
                    ✅ Approve
                  </button>
                  <button
                    onClick={() => handleReject(appt._id, appt.patientName)}
                    disabled={processingId === appt._id}
                    style={{
                      padding: '0.5rem 1.1rem',
                      borderRadius: '10px',
                      border: '1.5px solid #dc2626',
                      background: 'transparent',
                      color: '#dc2626',
                      fontWeight: '700',
                      fontSize: '0.85rem',
                      cursor: processingId === appt._id ? 'wait' : 'pointer',
                      opacity: processingId === appt._id ? 0.6 : 1,
                      transition: 'all 0.2s ease',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.3rem'
                    }}
                    onMouseEnter={(e) => { if (processingId !== appt._id) { e.currentTarget.style.background = '#dc2626'; e.currentTarget.style.color = '#fff'; } }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#dc2626'; }}
                  >
                    ❌ Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* RESPONSIVE GRID WRAPPER */}
      {activeTab === 'queue' && (
        <div className="grid-layout">

        {/* LEFT SIDEBAR: Metrics */}
        <div className="metrics-sidebar">
          <div className="metric-card metric-in-progress">
            <h3>In Progress</h3>
            <p>{inProgressPatients.length}</p>
          </div>

          <div className="metric-card metric-waiting">
            <h3>Waiting</h3>
            <p>{waitingPatients.length}</p>
          </div>

          <div className="metric-card metric-completed">
            <h3>Completed</h3>
            <p>{completedPatients.length}</p>
          </div>

          <div className="metric-card" style={{ background: 'rgba(99, 102, 241, 0.05)', border: '1px solid rgba(99, 102, 241, 0.15)', color: 'var(--secondary)' }}>
            <h3>Avg Wait</h3>
            <p>{getAverageWaitTime()} min</p>
          </div>

          {/* Pending requests metric */}
          {pendingAppointments.length > 0 && (
            <div className="metric-card" style={{ background: 'rgba(234, 179, 8, 0.05)', border: '1px solid rgba(234, 179, 8, 0.15)', color: '#b45309' }}>
              <h3>Pending</h3>
              <p>{pendingAppointments.length}</p>
            </div>
          )}
        </div>

        {/* RIGHT MAIN AREA: Patient Queue */}
        <div>

          {/* Header area with styled dropdown filter */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
            <h2 className="section-title" style={{ margin: 0 }}>Active Queue</h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', fontWeight: '700' }}>Filter Queue:</label>
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="input-field"
                style={{
                  margin: 0,
                  padding: '0.4rem 2rem 0.4rem 1rem',
                  borderRadius: '10px',
                  fontSize: '0.85rem',
                  width: 'auto',
                  cursor: 'pointer',
                  borderColor: 'var(--primary)'
                }}
              >
                <option value="All">🌐 All Patients ({myPatients.length})</option>
                <option value="In Progress">🩺 In Progress ({inProgressPatients.length})</option>
                <option value="Waiting">⏳ Waiting ({waitingPatients.length})</option>
                <option value="Completed">✅ Completed ({completedPatients.length})</option>
                <option value="Avg Wait">🕒 Sort by Wait Time ({waitingPatients.length})</option>
              </select>
            </div>
          </div>

          {filter === 'Avg Wait' && (
            <div style={{
              background: 'rgba(14, 165, 233, 0.05)',
              border: '1.5px solid rgba(14, 165, 233, 0.15)',
              color: 'var(--primary-dark)',
              padding: '1rem',
              borderRadius: '12px',
              fontSize: '0.9rem',
              fontWeight: '600',
              marginBottom: '1.5rem'
            }}>
              🕒 Showing patients waiting in line sorted by estimated arrival/wait times. Clinic average wait is <strong>{getAverageWaitTime()} minutes</strong>.
            </div>
          )}

          {filteredPatients.length === 0 ? (
            <p className="empty-state">No patients match the selected filter.</p>
          ) : (
            <div className="queue-list">
              {filteredPatients.map((patient) => (
                <div
                  key={patient.id}
                  className={`patient-card ${patient.status === 'In Progress' ? 'card-in-progress' : patient.status === 'Completed' ? 'card-completed' : 'card-waiting'}`}
                  style={{
                    borderLeft: patient.status === 'Completed' ? '6px solid var(--status-completed)' : undefined
                  }}
                >
                  <div className="patient-info">
                    <div className="patient-header">
                      <span className="patient-name">
                        {privacyMode ? maskName(patient.name) : patient.name}
                      </span>
                      <span className="patient-token">
                        Token #{patient.token}
                      </span>
                    </div>
                    <div className="patient-details">
                      <p>📞 {privacyMode ? maskPhone(patient.phone) : (patient.phone || 'N/A')}</p>
                      <p>
                        ⚕️ Complaint:{' '}
                        {privacyMode ? (
                          <span style={{
                            fontStyle: 'italic',
                            color: '#e11d48',
                            backgroundColor: 'rgba(225, 29, 72, 0.05)',
                            padding: '0.2rem 0.6rem',
                            borderRadius: '6px',
                            border: '1px solid rgba(225, 29, 72, 0.15)',
                            fontWeight: '600',
                            display: 'inline-block'
                          }}>
                            {t('privacy_hidden_label') || 'Hidden for privacy'}
                          </span>
                        ) : (
                          patient.complaint || patient.encounterType
                        )}
                      </p>
                      <p className="patient-time">
                        Checked in at {formatTime(patient.checkInTime)}
                        {patient.status === 'Waiting' && ` • Est. Wait: ${getWaitTimeForPatient(patient.id)}m`}
                        {patient.status === 'Completed' && ` • Status: Completed`}
                      </p>
                    </div>
                  </div>

                  <div className="patient-actions" style={{ flexWrap: 'wrap', gap: '0.5rem' }}>
                    {patient.status === 'Waiting' && (
                      <>
                        <button
                          onClick={() => toggleEmergency(patient.id)}
                          style={{
                            padding: '0.4rem 0.75rem',
                            borderRadius: '8px',
                            border: patient.isEmergency ? '1.5px solid #ef4444' : '1px solid #cbd5e1',
                            background: patient.isEmergency ? '#ef4444' : '#f8fafc',
                            color: patient.isEmergency ? '#ffffff' : '#64748b',
                            fontSize: '0.78rem',
                            fontWeight: '800',
                            cursor: 'pointer'
                          }}
                          title="Toggle Emergency Priority"
                        >
                          {patient.isEmergency ? '🚨 EMERGENCY' : '🚨 Priority'}
                        </button>
                        <button onClick={() => handleUpdateStatus(patient.id, patient.token, 'In Progress')} className="btn-primary btn-action">
                          🩺 {t('start visit') || 'Start Visit'}
                        </button>
                      </>
                    )}
                    {patient.status === 'In Progress' && (
                      <>
                        <button
                          onClick={() => setSelectedPrescriptionPatient(patient)}
                          style={{
                            padding: '0.4rem 0.75rem',
                            borderRadius: '8px',
                            border: '1.5px solid var(--primary)',
                            background: 'rgba(14, 165, 233, 0.1)',
                            color: 'var(--primary-dark)',
                            fontSize: '0.78rem',
                            fontWeight: '800',
                            cursor: 'pointer'
                          }}
                        >
                          📝 Prescription
                        </button>
                        <button onClick={() => handleUpdateStatus(patient.id, patient.token, 'Completed')} className="btn-primary btn-action btn-complete">
                          ✅ {t('complete visit') || 'Complete'}
                        </button>
                      </>
                    )}
                    {patient.status === 'Completed' && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {patient.prescription ? (
                          <button
                            onClick={() => setViewPrescriptionPatient(patient)}
                            style={{
                              padding: '0.35rem 0.75rem',
                              borderRadius: '8px',
                              border: '1.5px solid #10b981',
                              background: 'rgba(16, 185, 129, 0.1)',
                              color: '#10b981',
                              fontSize: '0.78rem',
                              fontWeight: '800',
                              cursor: 'pointer'
                            }}
                          >
                            📋 View Rx
                          </button>
                        ) : (
                          <button
                            onClick={() => setSelectedPrescriptionPatient(patient)}
                            style={{
                              padding: '0.35rem 0.75rem',
                              borderRadius: '8px',
                              border: '1px solid #cbd5e1',
                              background: '#f8fafc',
                              color: '#64748b',
                              fontSize: '0.78rem',
                              fontWeight: '700',
                              cursor: 'pointer'
                            }}
                          >
                            + Add Rx
                          </button>
                        )}
                        <span style={{
                          color: 'var(--status-completed)',
                          fontWeight: '700',
                          fontSize: '0.8rem',
                          textTransform: 'uppercase',
                          padding: '0.25rem 0.6rem',
                          backgroundColor: 'var(--status-completed-bg)',
                          borderRadius: '20px',
                          border: '1px solid var(--status-completed-border)'
                        }}>
                          Finished
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
      )}

      {/* ======= ANALYTICS & INSIGHTS VIEW ======= */}
      {activeTab === 'analytics' && (
        <div style={{ animation: 'fadeIn 0.3s ease' }}>
          {/* Stats Cards */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1.25rem',
            marginBottom: '2rem'
          }}>
            <div style={{
              padding: '1.5rem',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
              color: '#ffffff',
              boxShadow: '0 10px 25px -5px rgba(2, 132, 199, 0.3)'
            }}>
              <span style={{ fontSize: '1.75rem' }}>👥</span>
              <h3 style={{ margin: '0.5rem 0 0.25rem', fontSize: '0.85rem', fontWeight: '800', opacity: 0.9, textTransform: 'uppercase' }}>Total Patients</h3>
              <p style={{ margin: 0, fontSize: '2rem', fontWeight: '900' }}>{myPatients.length}</p>
            </div>

            <div style={{
              padding: '1.5rem',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: '#ffffff',
              boxShadow: '0 10px 25px -5px rgba(5, 150, 105, 0.3)'
            }}>
              <span style={{ fontSize: '1.75rem' }}>✅</span>
              <h3 style={{ margin: '0.5rem 0 0.25rem', fontSize: '0.85rem', fontWeight: '800', opacity: 0.9, textTransform: 'uppercase' }}>Completed</h3>
              <p style={{ margin: 0, fontSize: '2rem', fontWeight: '900' }}>{completedPatients.length}</p>
            </div>

            <div style={{
              padding: '1.5rem',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
              color: '#ffffff',
              boxShadow: '0 10px 25px -5px rgba(79, 70, 229, 0.3)'
            }}>
              <span style={{ fontSize: '1.75rem' }}>⚡</span>
              <h3 style={{ margin: '0.5rem 0 0.25rem', fontSize: '0.85rem', fontWeight: '800', opacity: 0.9, textTransform: 'uppercase' }}>Avg Wait Time</h3>
              <p style={{ margin: 0, fontSize: '2rem', fontWeight: '900' }}>{getAverageWaitTime()} mins</p>
            </div>

            <div style={{
              padding: '1.5rem',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              color: '#ffffff',
              boxShadow: '0 10px 25px -5px rgba(217, 119, 6, 0.3)'
            }}>
              <span style={{ fontSize: '1.75rem' }}>🚨</span>
              <h3 style={{ margin: '0.5rem 0 0.25rem', fontSize: '0.85rem', fontWeight: '800', opacity: 0.9, textTransform: 'uppercase' }}>Active in Queue</h3>
              <p style={{ margin: 0, fontSize: '2rem', fontWeight: '900' }}>{waitingPatients.length + inProgressPatients.length}</p>
            </div>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '2rem',
            marginBottom: '2rem'
          }}>
            {/* Caseload Breakdown */}
            <div className="card" style={{ padding: '2rem', borderRadius: '24px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
                🏥 Specialty Load Split
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {Object.entries(
                  myPatients.reduce((acc, p) => {
                    acc[p.encounterType] = (acc[p.encounterType] || 0) + 1;
                    return acc;
                  }, {})
                ).map(([specialty, count]) => {
                  const percentage = Math.round((count / (myPatients.length || 1)) * 100);
                  let color = 'linear-gradient(90deg, #0ea5e9, #38bdf8)';
                  if (specialty.includes('Cardio')) color = 'linear-gradient(90deg, #ef4444, #f87171)';
                  else if (specialty.includes('Urgent')) color = 'linear-gradient(90deg, #f59e0b, #fbbf24)';
                  else if (specialty.includes('Dental')) color = 'linear-gradient(90deg, #10b981, #34d399)';

                  return (
                    <div key={specialty}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                        <span style={{ color: 'var(--text-primary)' }}>{specialty}</span>
                        <span style={{ color: 'var(--text-secondary)' }}>{count} patients ({percentage}%)</span>
                      </div>
                      <div style={{ height: '12px', background: 'rgba(15, 23, 42, 0.05)', borderRadius: '10px', overflow: 'hidden' }}>
                        <div style={{ width: `${percentage}%`, height: '100%', background: color, borderRadius: '10px', transition: 'width 0.5s ease-out' }}></div>
                      </div>
                    </div>
                  );
                })}
                {myPatients.length === 0 && (
                  <p style={{ color: 'var(--text-secondary)', textAlign: 'center', margin: '2rem 0' }}>No patient data logged today.</p>
                )}
              </div>
            </div>

            {/* Peak Hours distribution */}
            <div className="card" style={{ padding: '2rem', borderRadius: '24px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
                🕐 Peak Check-In Hours
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {[
                  { slot: 'Morning (09:00 AM - 12:00 PM)', count: myPatients.filter(p => {
                    const hr = new Date(p.checkInTime).getHours();
                    return hr >= 9 && hr < 12;
                  }).length },
                  { slot: 'Afternoon (12:00 PM - 03:00 PM)', count: myPatients.filter(p => {
                    const hr = new Date(p.checkInTime).getHours();
                    return hr >= 12 && hr < 15;
                  }).length },
                  { slot: 'Evening (03:00 PM - 07:00 PM)', count: myPatients.filter(p => {
                    const hr = new Date(p.checkInTime).getHours();
                    return hr >= 15 && hr < 19;
                  }).length }
                ].map(({ slot, count }) => {
                  const maxCount = Math.max(...[myPatients.length]) || 1;
                  const ratio = Math.round((count / maxCount) * 100);

                  return (
                    <div key={slot} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span style={{ fontSize: '0.82rem', fontWeight: '700', color: 'var(--text-secondary)', width: '160px', flexShrink: 0 }}>
                        {slot}
                      </span>
                      <div style={{ flex: 1, height: '10px', background: 'rgba(15, 23, 42, 0.04)', borderRadius: '10px', overflow: 'hidden' }}>
                        <div style={{ width: `${ratio}%`, height: '100%', background: 'linear-gradient(90deg, #6366f1, #818cf8)', borderRadius: '10px' }}></div>
                      </div>
                      <span style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--text-primary)', width: '30px', textAlign: 'right' }}>
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Doctor status list */}
          <div className="card" style={{ padding: '2rem', borderRadius: '24px', marginBottom: '2rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>
              🩺 Active Specialists Status
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.25rem' }}>
              {Object.entries(doctorStatuses).map(([doctor, status]) => (
                <div key={doctor} style={{
                  padding: '1.25rem',
                  borderRadius: '16px',
                  border: '1.5px solid var(--border-color)',
                  background: 'rgba(255, 255, 255, 0.8)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}>
                  <div>
                    <h4 style={{ margin: 0, fontWeight: '800', fontSize: '0.95rem', color: 'var(--text-primary)' }}>{doctor}</h4>
                    <p style={{ margin: '0.2rem 0 0', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      Role: Consultant Specialist
                    </p>
                  </div>
                  <span style={{
                    padding: '0.35rem 0.75rem',
                    borderRadius: '20px',
                    fontSize: '0.78rem',
                    fontWeight: '800',
                    background: status === 'Active' ? 'rgba(16, 185, 129, 0.1)' : status === 'On Break' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    color: status === 'Active' ? '#10b981' : status === 'On Break' ? '#d97706' : '#ef4444'
                  }}>
                    {status === 'Active' ? '🟢 Active' : status === 'On Break' ? '☕ Break' : '🔴 Offline'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Prescription Entry Form Modal */}
      {selectedPrescriptionPatient && createPortal(
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(15, 23, 42, 0.65)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999999,
          padding: '1.5rem',
          animation: 'backdropFadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards'
        }}>
          <style>{`
            @keyframes backdropFadeIn {
              from { opacity: 0; }
              to { opacity: 1; }
            }
            @keyframes modalPopIn {
              from { opacity: 0; transform: scale(0.92) translateY(16px); }
              to { opacity: 1; transform: scale(1) translateY(0); }
            }
          `}</style>

          <div style={{
            background: '#ffffff',
            borderRadius: '24px',
            padding: '2.25rem',
            maxWidth: '540px',
            width: '100%',
            border: '1.5px solid var(--border-color)',
            boxShadow: '0 25px 60px -15px rgba(15, 23, 42, 0.35)',
            animation: 'modalPopIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: '800', color: 'var(--text-primary)', letterSpacing: '-0.3px' }}>
                📝 Add Prescription for {selectedPrescriptionPatient.name}
              </h3>
              <span style={{
                background: 'rgba(14, 165, 233, 0.1)',
                color: 'var(--primary-dark)',
                fontWeight: '800',
                fontSize: '0.8rem',
                padding: '0.3rem 0.65rem',
                borderRadius: '10px'
              }}>
                Token #{selectedPrescriptionPatient.token}
              </span>
            </div>
            
            <form onSubmit={(e) => {
              e.preventDefault();
              savePrescription(selectedPrescriptionPatient.id, {
                diagnosis: rxDiagnosis || 'Outpatient Consultation',
                medications: rxMedName ? [{ name: rxMedName, dosage: rxDosage || 'As directed' }] : [],
                followUpDate: rxFollowUp || ''
              });
              setSelectedPrescriptionPatient(null);
              setRxDiagnosis('');
              setRxMedName('');
              setRxDosage('');
              setRxFollowUp('');
              if (window.Swal) {
                window.Swal.fire({ icon: 'success', title: 'Prescription Saved!', confirmButtonColor: '#0284c7' });
              }
            }}>
              <div style={{ marginBottom: '1.25rem' }}>
                <label className="form-label">Diagnosis / Clinical Notes</label>
                <textarea
                  className="input-field"
                  rows={2}
                  placeholder="e.g. Mild viral fever & fatigue"
                  value={rxDiagnosis}
                  onChange={(e) => setRxDiagnosis(e.target.value)}
                  style={{ borderRadius: '12px' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '0.85rem', marginBottom: '1.25rem' }}>
                <div>
                  <label className="form-label">Medicine Name</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g. Paracetamol 650mg"
                    value={rxMedName}
                    onChange={(e) => setRxMedName(e.target.value)}
                    style={{ borderRadius: '12px' }}
                  />
                </div>
                <div>
                  <label className="form-label">Dosage & Frequency</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="e.g. 1 tab after food (3 days)"
                    value={rxDosage}
                    onChange={(e) => setRxDosage(e.target.value)}
                    style={{ borderRadius: '12px' }}
                  />
                </div>
              </div>

              <div style={{ marginBottom: '1.75rem' }}>
                <label className="form-label">Follow-up Date (Optional)</label>
                <input
                  type="date"
                  className="input-field"
                  value={rxFollowUp}
                  onChange={(e) => setRxFollowUp(e.target.value)}
                  style={{ borderRadius: '12px' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setSelectedPrescriptionPatient(null)}
                  style={{
                    padding: '0.75rem 1.5rem',
                    borderRadius: '12px',
                    border: '1.5px solid #cbd5e1',
                    background: '#f8fafc',
                    color: '#475569',
                    fontWeight: '700',
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#e2e8f0';
                    e.currentTarget.style.borderColor = '#94a3b8';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#f8fafc';
                    e.currentTarget.style.borderColor = '#cbd5e1';
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{
                    padding: '0.75rem 1.75rem',
                    borderRadius: '12px',
                    border: 'none',
                    background: 'linear-gradient(135deg, #0ea5e9, #0284c7)',
                    color: '#ffffff',
                    fontWeight: '800',
                    fontSize: '0.9rem',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    boxShadow: '0 6px 20px rgba(14, 165, 233, 0.35)',
                    transition: 'all 0.2s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-2px)';
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(14, 165, 233, 0.45)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 6px 20px rgba(14, 165, 233, 0.35)';
                  }}
                >
                  💊 Save Prescription
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}

      {/* Prescription View Modal */}
      {viewPrescriptionPatient && (
        <PatientPrescriptionModal
          patient={viewPrescriptionPatient}
          onClose={() => setViewPrescriptionPatient(null)}
        />
      )}
    </div>
  );
}
