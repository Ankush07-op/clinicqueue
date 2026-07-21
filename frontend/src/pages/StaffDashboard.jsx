import { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

// Default pre-seeded clinic staff members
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

export default function StaffDashboard() {
  const { t } = useLanguage();
  const { user } = useAuth();

  // State for staff list
  const [staffList, setStaffList] = useState([]);
  const [loading, setLoading] = useState(true);

  // State for new staff form
  const [newName, setNewName] = useState('');
  const [newRole, setNewRole] = useState('Nurse');
  const [initialHours, setInitialHours] = useState('120');
  const [showAddForm, setShowAddForm] = useState(false);

  // State for editing staff member
  const [editingStaff, setEditingStaff] = useState(null);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState('Nurse');
  const [editTodayHours, setEditTodayHours] = useState('');
  const [editMonthlyHours, setEditMonthlyHours] = useState('');

  const STAFF_API = 'http://localhost:5000/api/staff';

  // Fetch staff list from backend
  const fetchStaff = async () => {
    try {
      const res = await fetch(STAFF_API);
      if (!res.ok) throw new Error('Fetch failed');
      const data = await res.json();
      const formatted = data.map(s => ({ ...s, id: s._id || s.id }));
      setStaffList(formatted);
      localStorage.setItem('clinic_staff_members', JSON.stringify(formatted));
    } catch {
      console.warn('⚠️ Backend staff API offline. Loading from fallback cache.');
      const saved = localStorage.getItem('clinic_staff_members');
      setStaffList(saved ? JSON.parse(saved) : DEFAULT_STAFF.map((s, idx) => ({ ...s, id: 'staff_seed_' + idx })));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  // Sync to LocalStorage whenever staffList updates (keeps fallback cache current)
  useEffect(() => {
    if (staffList.length > 0) {
      localStorage.setItem('clinic_staff_members', JSON.stringify(staffList));
    }
  }, [staffList]);

  // Auth Protection
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (user.role !== 'admin') {
    return <Navigate to="/patient-dashboard" replace />;
  }

  // Edit Handlers
  const handleStartEdit = (staff) => {
    setEditingStaff(staff);
    setEditName(staff.name);
    setEditRole(staff.role);
    setEditTodayHours(staff.todayHours.toString());
    setEditMonthlyHours(staff.monthlyHours.toString());
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editName.trim()) return;

    const updatedData = {
      name: editName,
      role: editRole,
      todayHours: parseFloat(editTodayHours) || 0,
      monthlyHours: parseFloat(editMonthlyHours) || 0
    };

    try {
      const res = await fetch(`${STAFF_API}/${editingStaff.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData)
      });
      if (!res.ok) throw new Error('Update failed');
      const data = await res.json();

      setStaffList(prevList =>
        prevList.map(staff =>
          staff.id === editingStaff.id ? { ...data, id: data._id || data.id } : staff
        )
      );
    } catch {
      // Local fallback
      setStaffList(prevList =>
        prevList.map(staff =>
          staff.id === editingStaff.id ? { ...staff, ...updatedData } : staff
        )
      );
    }
    setEditingStaff(null);

    if (window.Swal) {
      window.Swal.fire({
        icon: 'success',
        title: 'Changes Saved',
        text: 'Staff details updated successfully.',
        confirmButtonColor: '#0284c7'
      });
    }
  };

  // Toggle Shift: Check In or Check Out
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

      // Realistic timings mock: under 10 seconds counts as an 8-hour demonstration shift
      let sessionHours = diffMs / 3600000;
      if (diffMs < 10000) {
        sessionHours = 8;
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

      setStaffList(prevList =>
        prevList.map(item =>
          item.id === staffId ? { ...data, id: data._id || data.id } : item
        )
      );
    } catch {
      // Local fallback
      setStaffList(prevList =>
        prevList.map(item =>
          item.id === staffId ? { ...item, ...updatedShiftData } : item
        )
      );
    }
  };

  // Reset Today's hours (e.g. for next day simulation)
  const handleResetDailyHours = async (staffId) => {
    try {
      const res = await fetch(`${STAFF_API}/${staffId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ todayHours: 0 })
      });
      if (!res.ok) throw new Error('Reset failed');
      const data = await res.json();

      setStaffList(prevList =>
        prevList.map(staff =>
          staff.id === staffId ? { ...data, id: data._id || data.id } : staff
        )
      );
    } catch {
      setStaffList(prevList =>
        prevList.map(staff =>
          staff.id === staffId ? { ...staff, todayHours: 0 } : staff
        )
      );
    }

    if (window.Swal) {
      window.Swal.fire({
        icon: 'success',
        title: 'Daily Hours Reset',
        text: "Today's logged hours have been cleared for this staff member.",
        confirmButtonColor: '#0284c7'
      });
    }
  };

  // Add new staff member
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
      // Local fallback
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
      if (window.confirm("Are you sure you want to remove this staff member?")) {
        performDelete();
      }
      return;
    }

    window.Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this staff profile deletion!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#0284c7',
      cancelButtonColor: '#e11d48',
      confirmButtonText: 'Yes, remove staff!'
    }).then((result) => {
      if (result.isConfirmed) {
        performDelete();
        window.Swal.fire({
          icon: 'success',
          title: 'Removed!',
          text: 'Staff member has been successfully deleted from directory.',
          confirmButtonColor: '#0284c7'
        });
      }
    });
  };

  return (
    <div className="page-container dashboard-container">

      {/* Header section */}
      <div className="dashboard-header" style={{ marginBottom: '2.5rem' }}>
        <div>
          <h1 className="dashboard-title">👥 {t('nav_staff_dashboard') || 'Staff Directory & Shifts'}</h1>
          <p className="checkin-subtitle">Manage clinic staff members, track office check-in / check-out times, and view logged work hours.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="btn-primary"
          style={{ width: 'auto', padding: '0.65rem 1.25rem', borderRadius: '10px', fontSize: '0.9rem' }}
        >
          {showAddForm ? '✕ Cancel' : '➕ Add Staff'}
        </button>
      </div>

      {/* Add Staff Form Card */}
      {showAddForm && (
        <div className="success-box" style={{
          background: 'rgba(255, 255, 255, 0.8)',
          border: '1.5px solid var(--border-color)',
          padding: '2rem',
          borderRadius: '20px',
          marginBottom: '2.5rem',
          maxWidth: '600px'
        }}>
          <h3 style={{ fontSize: '1.2rem', fontWeight: '800', marginBottom: '1.25rem', color: 'var(--text-primary)' }}>➕ Register New Clinic Staff</h3>

          <form onSubmit={handleAddStaff} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div>
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className="input-field"
                placeholder="e.g. Dr. Ramesh Gupta"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div>
                <label className="form-label">Role</label>
                <select
                  className="input-field"
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value)}
                >
                  <option value="General Physician">General Physician</option>
                  <option value="Specialist Doctor">Specialist Doctor</option>
                  <option value="Nurse">Nurse</option>
                  <option value="Clinic Assistant">Clinic Assistant</option>
                  <option value="Receptionist">Receptionist</option>
                  <option value="Administrator">Administrator</option>
                </select>
              </div>

              <div>
                <label className="form-label">Base Monthly Hours</label>
                <input
                  type="number"
                  className="input-field"
                  placeholder="e.g. 160"
                  value={initialHours}
                  onChange={(e) => setInitialHours(e.target.value)}
                  required
                />
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ padding: '0.75rem 1.5rem', width: 'auto', alignSelf: 'flex-start' }}>
              Create Staff Profile
            </button>
          </form>
        </div>
      )}

      {/* Staff Log Table Board */}
      <div className="success-box" style={{
        background: '#ffffff',
        border: '1px solid var(--border-color)',
        borderRadius: '20px',
        padding: '2rem',
        boxShadow: '0 4px 20px rgba(148, 163, 184, 0.04)',
        overflowX: 'auto'
      }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--border-color)', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 'bold' }}>
              <th style={{ padding: '1rem' }}>Staff Name</th>
              <th style={{ padding: '1rem' }}>Role</th>
              <th style={{ padding: '1rem' }}>Status</th>
              <th style={{ padding: '1rem', textAlign: 'center' }}>Daily Hours</th>
              <th style={{ padding: '1rem', textAlign: 'center' }}>Monthly Hours</th>
              <th style={{ padding: '1rem', textAlign: 'right', minWidth: '380px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {staffList.map((staff) => (
              <tr key={staff.id} style={{ borderBottom: '1px solid var(--border-color)', fontSize: '0.95rem', color: 'var(--text-primary)' }}>
                <td style={{ padding: '1.25rem 1rem', fontWeight: '600' }}>
                  {staff.name}
                </td>
                <td style={{ padding: '1.25rem 1rem', color: 'var(--text-secondary)' }}>
                  {staff.role}
                </td>
                <td style={{ padding: '1.25rem 1rem' }}>
                  <span style={{
                    padding: '0.35rem 0.75rem',
                    borderRadius: '20px',
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    textTransform: 'uppercase',
                    backgroundColor: staff.status === 'Online' ? 'var(--status-progress-bg)' : 'rgba(100, 116, 139, 0.08)',
                    color: staff.status === 'Online' ? 'var(--status-progress)' : 'var(--text-secondary)',
                    border: staff.status === 'Online' ? '1px solid var(--status-progress-border)' : '1px solid rgba(100, 116, 139, 0.15)',
                    whiteSpace: 'nowrap',
                    display: 'inline-block'
                  }}>
                    {staff.status === 'Online' ? '🟢 Checked In' : '⚪ Checked Out'}
                  </span>
                </td>
                <td style={{ padding: '1.25rem 1rem', textAlign: 'center', fontWeight: 'bold' }}>
                  {staff.todayHours} hrs
                </td>
                <td style={{ padding: '1.25rem 1rem', textAlign: 'center', fontWeight: 'bold', color: 'var(--primary-dark)' }}>
                  {staff.monthlyHours} hrs
                </td>
                <td style={{ padding: '1.25rem 1rem', textAlign: 'right', minWidth: '380px' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', flexWrap: 'nowrap', alignItems: 'center' }}>
                    <button
                      onClick={() => handleToggleShift(staff.id)}
                      className="btn-primary"
                      style={{
                        width: 'auto',
                        padding: '0.45rem 0.85rem',
                        borderRadius: '8px',
                        fontSize: '0.8rem',
                        background: staff.status === 'Online' ? '#ef4444' : 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
                        boxShadow: 'none',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {staff.status === 'Online' ? 'Check Out' : 'Check In'}
                    </button>
                    <button
                      onClick={() => handleStartEdit(staff)}
                      className="lang-toggle-btn"
                      style={{
                        padding: '0.45rem 0.85rem',
                        borderRadius: '8px',
                        fontSize: '0.8rem',
                        border: '1px solid rgba(14, 165, 233, 0.3)',
                        color: 'var(--primary-dark)',
                        background: 'rgba(14, 165, 233, 0.05)',
                        fontWeight: '700',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      ✏️ Edit
                    </button>
                    {staff.todayHours > 0 && (
                      <button
                        onClick={() => handleResetDailyHours(staff.id)}
                        className="lang-toggle-btn"
                        style={{ padding: '0.45rem 0.85rem', borderRadius: '8px', color: 'blue', fontSize: '0.8rem', whiteSpace: 'nowrap' }}
                      >
                        Reset Daily
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteStaff(staff.id)}
                      style={{
                        background: 'rgba(225, 29, 72, 0.05)',
                        border: '1.5px solid rgba(225, 29, 72, 0.15)',
                        color: '#e11d48',
                        padding: '0.45rem 0.85rem',
                        borderRadius: '8px',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        fontWeight: 'bold',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingStaff && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(15, 23, 42, 0.4)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="success-box" style={{
            background: '#ffffff',
            border: '1.5px solid var(--border-color)',
            padding: '2.5rem',
            borderRadius: '24px',
            maxWidth: '500px',
            width: '100%',
            boxShadow: '0 20px 40px rgba(0,0,0,0.12)',
            textAlign: 'left'
          }}>
            <h3 style={{ fontSize: '1.35rem', fontWeight: '800', marginBottom: '1.5rem', color: 'var(--text-primary)' }}>✏️ Edit Staff Details</h3>

            <form onSubmit={handleSaveEdit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div>
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="form-label">Role</label>
                <select
                  className="input-field"
                  value={editRole}
                  onChange={(e) => setEditRole(e.target.value)}
                >
                  <option value="General Physician">General Physician</option>
                  <option value="Specialist Doctor">Specialist Doctor</option>
                  <option value="Nurse">Nurse</option>
                  <option value="Clinic Assistant">Clinic Assistant</option>
                  <option value="Receptionist">Receptionist</option>
                  <option value="Administrator">Administrator</option>
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label className="form-label">Today's Hours</label>
                  <input
                    type="number"
                    step="0.1"
                    className="input-field"
                    value={editTodayHours}
                    onChange={(e) => setEditTodayHours(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="form-label">Monthly Hours</label>
                  <input
                    type="number"
                    step="0.1"
                    className="input-field"
                    value={editMonthlyHours}
                    onChange={(e) => setEditMonthlyHours(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem', justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  onClick={() => setEditingStaff(null)}
                  className="lang-toggle-btn"
                  style={{ padding: '0.65rem 1.25rem', color: 'blue', borderRadius: '10px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{ padding: '0.65rem 1.5rem', width: 'auto', borderRadius: '10px' }}
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
