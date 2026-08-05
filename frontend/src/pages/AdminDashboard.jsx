import { useState, useEffect, useCallback } from 'react';
import { Navigate } from 'react-router-dom';
import { useQueue } from '../context/QueueContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { playChime } from '../utils/chime';

const APPT_API = 'http://localhost:5000/api/appointments';
const STAFF_API = 'http://localhost:5000/api/staff';

const DEFAULT_STAFF = [
  {
    id: 'staff-1',
    name: 'Nurse Sunita Sharma',
    role: 'Head Nurse',
    status: 'Offline',
    todayHours: 0,
    monthlyHours: 138.5,
    checkInTime: null
  },
  {
    id: 'staff-2',
    name: 'Rahul Verma',
    role: 'Clinic Assistant',
    status: 'Offline',
    todayHours: 0,
    monthlyHours: 144.0,
    checkInTime: null
  },
  {
    id: 'staff-3',
    name: 'Dr. Vivek Sharma',
    role: 'General Physician',
    status: 'Offline',
    todayHours: 0,
    monthlyHours: 160.0,
    checkInTime: null
  }
];

export default function AdminDashboard() {
  const { 
    patients, updatePatientStatus, getAverageWaitTime, 
    fetchPatients, addPatient, toggleEmergency 
  } = useQueue();
  const { t } = useLanguage();
  const { user } = useAuth();

  // Tab State
  const [activeTab, setActiveTab] = useState('approvals'); // 'approvals', 'queues', 'breaks', 'staff', 'analytics'

  // Privacy and Filter state
  const [privacyMode, setPrivacyMode] = useState(() => {
    const saved = localStorage.getItem('clinic_privacy_mode');
    return saved !== null ? JSON.parse(saved) : false; // Default off for Admin
  });
  const [queueFilter, setQueueFilter] = useState('All');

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

  // Appointments approvals state
  const [pendingAppointments, setPendingAppointments] = useState([]);
  const [processingId, setProcessingId] = useState(null);

  // Staff Management states
  const [staffList, setStaffList] = useState([]);
  const [staffLoading, setStaffLoading] = useState(true);
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('Nurse');
  const [initialHours, setInitialHours] = useState('120');
  const [showAddForm, setShowAddForm] = useState(false);

  const [editingStaff, setEditingStaff] = useState(null);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState('Nurse');
  const [editTodayHours, setEditTodayHours] = useState('');
  const [editMonthlyHours, setEditMonthlyHours] = useState('');

  // Fetch pending appointments
  const fetchPendingAppointments = useCallback(async () => {
    try {
      const res = await fetch(`${APPT_API}?status=pending`);
      if (!res.ok) throw new Error('Fetch failed');
      const data = await res.json();
      setPendingAppointments(data);
    } catch {
      const shared = JSON.parse(localStorage.getItem('clinic_shared_appointments') || '[]');
      const pending = shared.filter(a => a.status === 'pending');
      setPendingAppointments(pending);
    }
  }, []);

  // Fetch staff list
  const fetchStaff = useCallback(async () => {
    try {
      const res = await fetch(STAFF_API);
      if (!res.ok) throw new Error('Fetch failed');
      const data = await res.json();
      const formatted = data.map(s => ({ ...s, id: s._id || s.id }));
      setStaffList(formatted);
      localStorage.setItem('clinic_staff_members', JSON.stringify(formatted));
    } catch {
      const saved = localStorage.getItem('clinic_staff_members');
      setStaffList(saved ? JSON.parse(saved) : DEFAULT_STAFF.map((s, idx) => ({ ...s, id: 'staff_seed_' + idx })));
    } finally {
      setStaffLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPendingAppointments();
    fetchStaff();
    const interval = setInterval(() => {
      fetchPendingAppointments();
      fetchPatients();
    }, 5000);
    return () => clearInterval(interval);
  }, [fetchPendingAppointments, fetchPatients, fetchStaff]);

  // Sync privacy mode to local storage
  useEffect(() => {
    localStorage.setItem('clinic_privacy_mode', JSON.stringify(privacyMode));
  }, [privacyMode]);

  // Sync staff fallback
  useEffect(() => {
    if (staffList.length > 0) {
      localStorage.setItem('clinic_staff_members', JSON.stringify(staffList));
    }
  }, [staffList]);

  // Redirect if unauthorized
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== 'admin') {
    return <Navigate to="/patient-dashboard" replace />;
  }

  // Doctor status change
  const handleStatusChange = (doctor, newStatus) => {
    const updated = { ...doctorStatuses, [doctor]: newStatus };
    setDoctorStatuses(updated);
    localStorage.setItem('clinic_doctor_statuses', JSON.stringify(updated));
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

  // Appointment approval handler
  const handleApprove = async (apptId, patientName) => {
    setProcessingId(apptId);
    try {
      const res = await fetch(`${APPT_API}/${apptId}/approve`, { method: 'PUT' });
      if (!res.ok) throw new Error('Approve failed');
      const data = await res.json();
      const assignedToken = data.appointment?.assignedToken || data.assignedToken;

      setPendingAppointments(prev => prev.filter(a => a._id !== apptId));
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

  // Reject appointment handler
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
        body: JSON.stringify({ reason })
      });
      if (!res.ok) throw new Error('Reject failed');

      setPendingAppointments(prev => prev.filter(a => a._id !== apptId));
      const shared = JSON.parse(localStorage.getItem('clinic_shared_appointments') || '[]');
      const updatedShared = shared.map(a => a._id === apptId ? { ...a, status: 'rejected', rejectionReason: reason } : a);
      localStorage.setItem('clinic_shared_appointments', JSON.stringify(updatedShared));

      playChime('error');
      window.Swal.fire({
        icon: 'error',
        title: 'Appointment Rejected',
        text: `Request for ${patientName} was rejected.`,
        confirmButtonColor: '#dc2626'
      });
    } catch {
      setPendingAppointments(prev => prev.filter(a => a._id !== apptId));
      const shared = JSON.parse(localStorage.getItem('clinic_shared_appointments') || '[]');
      const updatedShared = shared.map(a => a._id === apptId ? { ...a, status: 'rejected', rejectionReason: reason } : a);
      localStorage.setItem('clinic_shared_appointments', JSON.stringify(updatedShared));
      playChime('error');
      window.Swal.fire({
        icon: 'error',
        title: 'Appointment Rejected (Offline)',
        text: `Request for ${patientName} was rejected locally.`,
        confirmButtonColor: '#dc2626'
      });
    } finally {
      setProcessingId(null);
    }
  };

  // Staff roster Shift toggle CheckIn / Out
  const handleToggleShift = async (staffId) => {
    const staff = staffList.find(s => s.id === staffId);
    if (!staff) return;

    const isCheckingIn = staff.status === 'Offline';
    if (window.Swal) {
      const Toast = window.Swal.mixin({
        toast: true,
        position: 'top-end',
        showConfirmButton: false,
        timer: 2500,
        timerProgressBar: true
      });
      Toast.fire({
        icon: isCheckingIn ? 'success' : 'info',
        title: isCheckingIn 
          ? `${staff.name} Checked In successfully` 
          : `${staff.name} Checked Out. Hours logged.`
      });
    }

    const now = new Date().toISOString();
    let updatedShiftData = {};

    if (isCheckingIn) {
      updatedShiftData = {
        status: 'Online',
        checkInTime: now
      };
    } else {
      const checkIn = staff.checkInTime ? new Date(staff.checkInTime).getTime() : Date.now();
      const diffMs = Date.now() - checkIn;
      let sessionHours = diffMs / 3600000;
      if (diffMs < 10000) {
        sessionHours = 8; // demo shift fallback
      }
      const roundedSession = Math.round(sessionHours * 10) / 10;
      updatedShiftData = {
        status: 'Offline',
        todayHours: Math.round((staff.todayHours + roundedSession) * 10) / 10,
        monthlyHours: Math.round((staff.monthlyHours + roundedSession) * 10) / 10,
        checkInTime: null
      };
    }

    try {
      const res = await fetch(`${STAFF_API}/${staffId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedShiftData)
      });
      if (!res.ok) throw new Error('Shift toggle failed');
      const data = await res.json();
      setStaffList(prevList => prevList.map(item => item.id === staffId ? { ...data, id: data._id || data.id } : item));
    } catch {
      setStaffList(prevList => prevList.map(item => item.id === staffId ? { ...item, ...updatedShiftData } : item));
    }
  };

  // Add new staff
  const handleAddStaff = async (e) => {
    e.preventDefault();
    if (!newName.trim()) return;

    const payload = {
      name: newName,
      role: newRole,
      status: 'Offline',
      todayHours: 0,
      monthlyHours: parseFloat(initialHours) || 0,
      checkInTime: null
    };

    try {
      const res = await fetch(STAFF_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error('Add failed');
      const saved = await res.json();
      setStaffList(prev => [...prev, { ...saved, id: saved._id || saved.id }]);
    } catch {
      const mockStaff = {
        id: 'staff_' + Date.now(),
        ...payload
      };
      setStaffList(prev => [...prev, mockStaff]);
    }

    setNewName('');
    setNewRole('Nurse');
    setInitialHours('120');
    setShowAddForm(false);

    if (window.Swal) {
      window.Swal.fire({
        icon: 'success',
        title: 'Staff Registered',
        text: `${newName} has been added to the directory.`,
        confirmButtonColor: '#0284c7'
      });
    }
  };

  // Delete staff member
  const handleDeleteStaff = async (staffId) => {
    const performDelete = async () => {
      try {
        const res = await fetch(`${STAFF_API}/${staffId}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Delete failed');
        setStaffList(prev => prev.filter(s => s.id !== staffId));
      } catch {
        setStaffList(prev => prev.filter(s => s.id !== staffId));
      }
    };

    if (!window.Swal) {
      if (window.confirm("Are you sure you want to remove this staff member?")) performDelete();
      return;
    }

    window.Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this staff profile deletion!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Yes, delete!'
    }).then((result) => {
      if (result.isConfirmed) {
        performDelete();
        window.Swal.fire('Deleted!', 'Staff member has been removed.', 'success');
      }
    });
  };

  // Helper functions for masking
  const maskName = (name) => {
    if (!name) return '';
    const parts = name.trim().split(' ');
    return parts.map(p => p.charAt(0) + '*'.repeat(Math.max(0, p.length - 1))).join(' ');
  };
  const maskPhone = (phone) => {
    if (!phone) return '';
    return phone.slice(0, 3) + '*****' + phone.slice(-2);
  };

  // Patient filters
  const waitingPatients = patients.filter((p) => p.status === 'Waiting');
  const inProgressPatients = patients.filter((p) => p.status === 'In Progress');
  const completedPatients = patients.filter((p) => p.status === 'Completed');

  const filteredPatients = patients.filter(patient => {
    if (queueFilter === 'All') return true;
    return patient.status === queueFilter;
  });

  return (
    <div className="page-container dashboard-container">
      
      {/* HEADER COMPONENT */}
      <div className="dashboard-header" style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <h1 className="dashboard-title" style={{ margin: 0 }}>🛡️ Administrative Dashboard</h1>
          
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button
              onClick={() => setPrivacyMode(!privacyMode)}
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
              {privacyMode ? '🔒 Privacy Mode: ON' : '🔓 Privacy Mode: OFF'}
            </button>

            <button
              onClick={() => {
                toggleEmergency();
                playChime('error');
              }}
              style={{
                backgroundColor: '#dc2626',
                color: '#ffffff',
                padding: '0.5rem 1.1rem',
                borderRadius: '12px',
                border: 'none',
                fontWeight: '800',
                fontSize: '0.85rem',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(220, 38, 38, 0.2)'
              }}
            >
              🚨 Emergency Mode
            </button>
          </div>
        </div>
      </div>

      {/* METRICS ROW */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1.5rem',
        marginBottom: '2rem'
      }}>
        <div className="card" style={{ padding: '1.25rem', borderRadius: '16px', background: 'rgba(2, 132, 199, 0.05)', border: '1px solid rgba(2, 132, 199, 0.15)', textAlign: 'center' }}>
          <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Total Checked-In</h4>
          <p style={{ margin: 0, fontSize: '1.8rem', fontWeight: '800', color: 'var(--primary-dark)' }}>{patients.length}</p>
        </div>
        <div className="card" style={{ padding: '1.25rem', borderRadius: '16px', background: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.15)', textAlign: 'center' }}>
          <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Completed Visits</h4>
          <p style={{ margin: 0, fontSize: '1.8rem', fontWeight: '800', color: '#059669' }}>{completedPatients.length}</p>
        </div>
        <div className="card" style={{ padding: '1.25rem', borderRadius: '16px', background: 'rgba(245, 158, 11, 0.05)', border: '1px solid rgba(245, 158, 11, 0.15)', textAlign: 'center' }}>
          <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Waiting in Line</h4>
          <p style={{ margin: 0, fontSize: '1.8rem', fontWeight: '800', color: '#d97706' }}>{waitingPatients.length}</p>
        </div>
        <div className="card" style={{ padding: '1.25rem', borderRadius: '16px', background: 'rgba(234, 179, 8, 0.05)', border: '1px solid rgba(234, 179, 8, 0.15)', textAlign: 'center' }}>
          <h4 style={{ margin: '0 0 0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Pending Requests</h4>
          <p style={{ margin: 0, fontSize: '1.8rem', fontWeight: '800', color: '#b45309' }}>{pendingAppointments.length}</p>
        </div>
      </div>

      {/* TABS SELECTOR */}
      <div style={{
        display: 'flex',
        gap: '0.5rem',
        borderBottom: '2px solid var(--border-color)',
        marginBottom: '2rem',
        overflowX: 'auto',
        paddingBottom: '0.2rem'
      }}>
        {[
          { id: 'approvals', label: `📋 Check-In Approvals (${pendingAppointments.length})` },
          { id: 'queues', label: `👥 Active Queues (${waitingPatients.length + inProgressPatients.length})` },
          { id: 'breaks', label: '🩺 Doctor Availability' },
          { id: 'staff', label: '📇 Staff Directory' },
          { id: 'analytics', label: '📊 Global Analytics' }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: '0.85rem 1.5rem',
              background: 'transparent',
              border: 'none',
              borderBottom: activeTab === tab.id ? '3px solid var(--primary)' : '3px solid transparent',
              color: activeTab === tab.id ? 'var(--primary-dark)' : 'var(--text-secondary)',
              fontWeight: '800',
              fontSize: '0.9rem',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s ease'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB CONTENT: CHECK-IN APPROVALS */}
      {activeTab === 'approvals' && (
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '1rem' }}>Pending Patient Check-Ins</h2>
          {pendingAppointments.length === 0 ? (
            <div className="card" style={{ padding: '2.5rem', borderRadius: '16px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              📭 No pending registration check-in requests at the moment.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {pendingAppointments.map(appt => (
                <div key={appt._id} style={{
                  padding: '1.25rem',
                  borderRadius: '16px',
                  border: '1.5px solid var(--border-color)',
                  background: 'var(--card-bg, #ffffff)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.02)'
                }}>
                  <div>
                    <p style={{ margin: 0, fontWeight: '800', fontSize: '1rem', color: 'var(--text-primary)' }}>
                      👤 {privacyMode ? maskName(appt.patientName) : appt.patientName}
                    </p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', marginTop: '0.4rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      <p style={{ margin: 0 }}>📞 {privacyMode ? maskPhone(appt.patientMobile) : appt.patientMobile}</p>
                      <p style={{ margin: 0 }}>👨‍⚕️ Specialty: <strong>{appt.doctorType}</strong></p>
                      {appt.symptoms && <p style={{ margin: 0 }}>📝 Symptoms: <em>{appt.symptoms}</em></p>}
                      <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--text-muted)' }}>🕐 Requested: {new Date(appt.createdAt).toLocaleTimeString()}</p>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '0.75rem' }}>
                    <button
                      onClick={() => handleApprove(appt._id, appt.patientName)}
                      disabled={processingId === appt._id}
                      className="btn-primary"
                      style={{ padding: '0.45rem 1rem', fontSize: '0.82rem', borderRadius: '8px', background: '#059669', border: 'none' }}
                    >
                      ✅ Approve
                    </button>
                    <button
                      onClick={() => handleReject(appt._id, appt.patientName)}
                      disabled={processingId === appt._id}
                      style={{ padding: '0.45rem 1rem', fontSize: '0.82rem', borderRadius: '8px', border: '1.5px solid #dc2626', color: '#dc2626', background: 'transparent', cursor: 'pointer', fontWeight: '700' }}
                    >
                      ❌ Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: ACTIVE QUEUES */}
      {activeTab === 'queues' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0 }}>Active Patient List</h2>
            <select
              value={queueFilter}
              onChange={(e) => setQueueFilter(e.target.value)}
              className="input-field"
              style={{ width: 'auto', padding: '0.4rem 2rem 0.4rem 1rem', fontSize: '0.85rem', margin: 0, borderRadius: '8px' }}
            >
              <option value="All">🌐 All Patients ({patients.length})</option>
              <option value="Waiting">⏳ Waiting ({waitingPatients.length})</option>
              <option value="In Progress">🩺 In Progress ({inProgressPatients.length})</option>
              <option value="Completed">✅ Completed ({completedPatients.length})</option>
            </select>
          </div>

          {filteredPatients.length === 0 ? (
            <div className="card" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
              No patients matched this filter status.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {filteredPatients.map(patient => (
                <div key={patient.id} style={{
                  padding: '1rem 1.25rem',
                  borderRadius: '12px',
                  border: '1px solid var(--border-color)',
                  background: 'var(--card-bg, #ffffff)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  borderLeft: patient.status === 'Completed' ? '5px solid #10b981' : patient.status === 'In Progress' ? '5px solid #3b82f6' : '5px solid #f59e0b'
                }}>
                  <div>
                    <span style={{ fontWeight: '800', fontSize: '0.95rem' }}>
                      Token #{patient.token} — {privacyMode ? maskName(patient.name) : patient.name}
                    </span>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                      🏥 Specialist: {patient.encounterType} | Status: <strong>{patient.status}</strong>
                    </div>
                  </div>
                  <span style={{
                    fontSize: '0.75rem',
                    fontWeight: '800',
                    textTransform: 'uppercase',
                    padding: '0.25rem 0.6rem',
                    borderRadius: '12px',
                    backgroundColor: patient.status === 'Completed' ? 'rgba(16, 185, 129, 0.1)' : patient.status === 'In Progress' ? 'rgba(59, 130, 246, 0.1)' : 'rgba(245, 158, 11, 0.1)',
                    color: patient.status === 'Completed' ? '#10b981' : patient.status === 'In Progress' ? '#3b82f6' : '#d97706'
                  }}>
                    {patient.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: DOCTOR AVAILABILITY */}
      {activeTab === 'breaks' && (
        <div className="card" style={{ padding: '2rem', borderRadius: '20px' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '1.5rem' }}>Set Doctor Availability Statuses</h2>
          
          <div style={{ display: 'flex', gap: '1rem', flexDirection: 'column', maxWidth: '500px' }}>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>Select Specialist Room:</label>
              <select
                className="input-field"
                value={selectedDoctorForStatus}
                onChange={(e) => setSelectedDoctorForStatus(e.target.value)}
              >
                <option value="Dr. Sharma - General">Dr. Sharma - General Medicine</option>
                <option value="Dr. Patel - Cardio">Dr. Patel - Cardiology</option>
                <option value="Urgent Care">Urgent Care Room</option>
              </select>
            </div>

            <div style={{ marginTop: '0.5rem' }}>
              <label style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>Current Status: <span style={{ color: 'var(--primary-dark)', fontWeight: '800' }}>{doctorStatuses[selectedDoctorForStatus] || 'Active'}</span></label>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                {['Active', 'On Break', 'Offline'].map(status => {
                  const currentStatus = doctorStatuses[selectedDoctorForStatus] || 'Active';
                  const isActive = currentStatus === status;
                  let bg = 'rgba(15, 23, 42, 0.05)';
                  let fg = 'var(--text-secondary)';
                  if (isActive) {
                    if (status === 'Active') { bg = '#10b981'; fg = '#fff'; }
                    else if (status === 'On Break') { bg = '#f59e0b'; fg = '#fff'; }
                    else { bg = '#ef4444'; fg = '#fff'; }
                  }

                  return (
                    <button
                      key={status}
                      onClick={() => handleStatusChange(selectedDoctorForStatus, status)}
                      style={{
                        flex: 1,
                        padding: '0.6rem',
                        borderRadius: '8px',
                        border: 'none',
                        fontWeight: '700',
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                        background: bg,
                        color: fg,
                        transition: 'all 0.15s'
                      }}
                    >
                      {status === 'Active' ? '🟢 Active' : status === 'On Break' ? '☕ On Break' : '🚪 Offline'}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: STAFF DIRECTORY */}
      {activeTab === 'staff' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0 }}>Clinic Staff Roster</h2>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="btn-primary"
              style={{ width: 'auto', padding: '0.5rem 1.25rem', margin: 0, fontSize: '0.85rem', borderRadius: '10px' }}
            >
              ➕ Register New Staff
            </button>
          </div>

          {showAddForm && (
            <form onSubmit={handleAddStaff} className="card" style={{ padding: '1.5rem', borderRadius: '16px', marginBottom: '1.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', alignItems: 'end' }}>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '700', display: 'block', marginBottom: '0.4rem' }}>Staff Name</label>
                <input
                  type="text"
                  placeholder="e.g. Nurse Sunita"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="input-field"
                  style={{ margin: 0 }}
                  required
                />
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '700', display: 'block', marginBottom: '0.4rem' }}>Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                  className="input-field"
                  style={{ margin: 0 }}
                >
                  <option value="Nurse">Nurse</option>
                  <option value="Clinic Assistant">Clinic Assistant</option>
                  <option value="General Physician">General Physician</option>
                  <option value="Cardiologist">Cardiologist</option>
                  <option value="Receptionist">Receptionist</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: '0.8rem', fontWeight: '700', display: 'block', marginBottom: '0.4rem' }}>Starting Monthly Hours</label>
                <input
                  type="number"
                  value={initialHours}
                  onChange={(e) => setInitialHours(e.target.value)}
                  className="input-field"
                  style={{ margin: 0 }}
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="submit" className="btn-primary" style={{ margin: 0, flex: 1, padding: '0.65rem' }}>Save</button>
                <button type="button" onClick={() => setShowAddForm(false)} style={{ margin: 0, flex: 1, padding: '0.65rem', borderRadius: '12px', border: '1px solid var(--border-color)', background: 'transparent' }}>Cancel</button>
              </div>
            </form>
          )}

          {staffLoading ? (
            <div style={{ textAlign: 'center', padding: '2rem' }}>Loading staff registry...</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem' }}>
              {staffList.map(staff => (
                <div key={staff.id} className="card" style={{ padding: '1.25rem', borderRadius: '16px', display: 'flex', justifyContent: 'space-between', flexDirection: 'column', gap: '1rem' }}>
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                      <div>
                        <h4 style={{ margin: 0, fontWeight: '800', fontSize: '1rem' }}>{staff.name}</h4>
                        <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: '700' }}>💼 {staff.role}</span>
                      </div>
                      <span style={{
                        padding: '0.15rem 0.5rem',
                        borderRadius: '12px',
                        fontSize: '0.7rem',
                        fontWeight: '800',
                        backgroundColor: staff.status === 'Online' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(148, 163, 184, 0.1)',
                        color: staff.status === 'Online' ? '#10b981' : '#64748b'
                      }}>
                        {staff.status === 'Online' ? '🟢 Checked-In' : '⚫ Checked-Out'}
                      </span>
                    </div>

                    <div style={{ marginTop: '0.75rem', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      <p style={{ margin: '0.2rem 0' }}>📅 Shift Hours Today: <strong>{staff.todayHours} hrs</strong></p>
                      <p style={{ margin: '0.2rem 0' }}>📊 Monthly Total: <strong>{staff.monthlyHours} hrs</strong></p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem' }}>
                    <button
                      onClick={() => handleToggleShift(staff.id)}
                      style={{
                        flex: 1,
                        padding: '0.45rem',
                        borderRadius: '8px',
                        fontSize: '0.78rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        border: 'none',
                        background: staff.status === 'Online' ? '#e2e8f0' : 'var(--primary)',
                        color: staff.status === 'Online' ? 'var(--text-primary)' : '#fff'
                      }}
                    >
                      {staff.status === 'Online' ? '🚪 Check Out' : '🔑 Check In'}
                    </button>
                    <button
                      onClick={() => handleDeleteStaff(staff.id)}
                      style={{
                        padding: '0.45rem 0.75rem',
                        borderRadius: '8px',
                        fontSize: '0.78rem',
                        fontWeight: '700',
                        cursor: 'pointer',
                        border: '1px solid #ef4444',
                        background: 'transparent',
                        color: '#ef4444'
                      }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB CONTENT: GLOBAL ANALYTICS */}
      {activeTab === 'analytics' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: '2rem'
          }}>
            {/* Caseload splits */}
            <div className="card" style={{ padding: '2rem', borderRadius: '24px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '1.5rem' }}>
                🏥 Specialty Load Split
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                {Object.entries(
                  patients.reduce((acc, p) => {
                    acc[p.encounterType] = (acc[p.encounterType] || 0) + 1;
                    return acc;
                  }, {})
                ).map(([specialty, count]) => {
                  const percentage = Math.round((count / (patients.length || 1)) * 100);
                  let color = 'linear-gradient(90deg, #0ea5e9, #38bdf8)';
                  if (specialty.includes('Cardio')) color = 'linear-gradient(90deg, #ef4444, #f87171)';
                  else if (specialty.includes('Urgent')) color = 'linear-gradient(90deg, #f59e0b, #fbbf24)';
                  else if (specialty.includes('Dental')) color = 'linear-gradient(90deg, #10b981, #34d399)';

                  return (
                    <div key={specialty}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: '700', marginBottom: '0.35rem' }}>
                        <span>{specialty}</span>
                        <span style={{ color: 'var(--text-secondary)' }}>{count} patients ({percentage}%)</span>
                      </div>
                      <div style={{ height: '12px', background: 'rgba(15, 23, 42, 0.05)', borderRadius: '10px', overflow: 'hidden' }}>
                        <div style={{ width: `${percentage}%`, height: '100%', background: color, borderRadius: '10px' }}></div>
                      </div>
                    </div>
                  );
                })}
                {patients.length === 0 && (
                  <p style={{ color: 'var(--text-secondary)', textAlign: 'center', margin: '2rem 0' }}>No patient data logged today.</p>
                )}
              </div>
            </div>

            {/* Peak hours */}
            <div className="card" style={{ padding: '2rem', borderRadius: '24px' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '1.5rem' }}>
                🕐 Peak Check-In Hours
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {[
                  { slot: 'Morning (09:00 AM - 12:00 PM)', count: patients.filter(p => {
                    const hr = new Date(p.checkInTime).getHours();
                    return hr >= 9 && hr < 12;
                  }).length },
                  { slot: 'Afternoon (12:00 PM - 03:00 PM)', count: patients.filter(p => {
                    const hr = new Date(p.checkInTime).getHours();
                    return hr >= 12 && hr < 15;
                  }).length },
                  { slot: 'Evening (03:00 PM - 07:00 PM)', count: patients.filter(p => {
                    const hr = new Date(p.checkInTime).getHours();
                    return hr >= 15 && hr < 19;
                  }).length }
                ].map(({ slot, count }) => {
                  const maxCount = Math.max(...[patients.length]) || 1;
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

          {/* Active specialists status breakdown */}
          <div className="card" style={{ padding: '2rem', borderRadius: '24px' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '1.5rem' }}>
              🩺 Clinic Specialist Status Summary
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.25rem' }}>
              {Object.entries(doctorStatuses).map(([doctor, status]) => (
                <div key={doctor} style={{ padding: '1rem', borderRadius: '12px', border: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontWeight: '700' }}>{doctor}</span>
                  <span style={{
                    fontSize: '0.72rem',
                    fontWeight: '800',
                    padding: '0.2rem 0.55rem',
                    borderRadius: '8px',
                    backgroundColor: status === 'Active' ? 'rgba(16, 185, 129, 0.1)' : status === 'On Break' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    color: status === 'Active' ? '#10b981' : status === 'On Break' ? '#d97706' : '#ef4444'
                  }}>
                    {status}
                  </span>
                </div>
              ))}
            </div>
          </div>
          
        </div>
      )}

    </div>
  );
}
