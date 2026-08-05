import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useQueue } from '../context/QueueContext';
import { useAuth } from '../context/AuthContext';

const APPT_API = 'http://localhost:5000/api/appointments';

export default function Navbar() {
  const { language, toggleLanguage, t } = useLanguage();
  const { backendOnline } = useQueue();
  const { user, logoutUser } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [history, setHistory] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();

  // Fetch unseen notifications for patient users
  const fetchNotifications = useCallback(async () => {
    if (!user || user.role === 'admin') return;
    try {
      const res = await fetch(`${APPT_API}?userId=${user.id}`);
      if (!res.ok) throw new Error('Fetch failed');
      const data = await res.json();
      // Only unseen approved/rejected
      const unseen = data.filter(a => (a.status === 'approved' || a.status === 'rejected') && !a.seenByPatient);
      setNotifications(unseen);
      const seen = data.filter(a => (a.status === 'approved' || a.status === 'rejected') && a.seenByPatient);
      setHistory(seen);
    } catch {
      // Fallback: load from user-specific cache and shared cache
      const cached = JSON.parse(localStorage.getItem('clinic_appointments_' + user.id) || '[]');
      const shared = JSON.parse(localStorage.getItem('clinic_shared_appointments') || '[]');
      const sharedUser = shared.filter(a => a.userId === user.id);

      const map = new Map();
      [...sharedUser, ...cached].forEach(item => map.set(item._id, item));
      const merged = Array.from(map.values());

      const unseen = merged.filter(a => (a.status === 'approved' || a.status === 'rejected') && !a.seenByPatient);
      setNotifications(unseen);
      const seen = merged.filter(a => (a.status === 'approved' || a.status === 'rejected') && a.seenByPatient);
      setHistory(seen);
    }
  }, [user]);

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 5000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  // Mark notification as seen
  const markAsSeen = async (apptId) => {
    try {
      await fetch(`${APPT_API}/${apptId}/mark-seen`, { method: 'PUT' });
    } catch { /* ignore offline */ }
    
    // Update local shared storage
    const shared = JSON.parse(localStorage.getItem('clinic_shared_appointments') || '[]');
    const updatedShared = shared.map(a => a._id === apptId ? { ...a, seenByPatient: true } : a);
    localStorage.setItem('clinic_shared_appointments', JSON.stringify(updatedShared));

    const userCached = JSON.parse(localStorage.getItem('clinic_appointments_' + (user?.id || '')) || '[]');
    const updatedUser = userCached.map(a => a._id === apptId ? { ...a, seenByPatient: true } : a);
    localStorage.setItem('clinic_appointments_' + (user?.id || ''), JSON.stringify(updatedUser));

    setNotifications(prev => prev.filter(n => n._id !== apptId));
  };

  // Mark all as seen
  const markAllSeen = async () => {
    for (const n of notifications) {
      try { await fetch(`${APPT_API}/${n._id}/mark-seen`, { method: 'PUT' }); } catch { /* ignore */ }
    }

    const shared = JSON.parse(localStorage.getItem('clinic_shared_appointments') || '[]');
    const updatedShared = shared.map(a => a.userId === user?.id ? { ...a, seenByPatient: true } : a);
    localStorage.setItem('clinic_shared_appointments', JSON.stringify(updatedShared));

    const userCached = JSON.parse(localStorage.getItem('clinic_appointments_' + (user?.id || '')) || '[]');
    const updatedUser = userCached.map(a => a.userId === user?.id ? { ...a, seenByPatient: true } : a);
    localStorage.setItem('clinic_appointments_' + (user?.id || ''), JSON.stringify(updatedUser));

    setNotifications([]);
  };

  // Close dropdowns on click outside
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!e.target.closest('.profile-dropdown-wrapper')) {
        setDropdownOpen(false);
      }
      if (!e.target.closest('.bell-dropdown-wrapper')) {
        setBellOpen(false);
      }
      if (!e.target.closest('.history-dropdown-wrapper')) {
        setHistoryOpen(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  const handleLogout = () => {
    if (!window.Swal) {
      logoutUser();
      setMenuOpen(false);
      navigate('/');
      return;
    }

    window.Swal.fire({
      title: 'Log Out?',
      text: 'Are you sure you want to log out of ClinicQueue?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Yes, Log Out'
    }).then((result) => {
      if (result.isConfirmed) {
        logoutUser();
        setMenuOpen(false);
        navigate('/');

        const Toast = window.Swal.mixin({
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 2000,
          timerProgressBar: true
        });
        Toast.fire({
          icon: 'success',
          title: 'Logged out successfully'
        });
      }
    });
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">

        <Link
          to="/"
          className="navbar-brand"
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', textDecoration: 'none' }}
          onClick={() => setMenuOpen(false)}
        >
          <img
            src="/logo.png"
            alt="ClinicQueue Logo"
            style={{
              height: '38px',
              width: 'auto',
              objectFit: 'contain',
              display: 'block',
              backgroundColor: '#ffffff',
              padding: '3px 8px',
              borderRadius: '8px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.15)'
            }}
          />
          {!backendOnline && (
            <span style={{
              fontSize: '0.7rem',
              backgroundColor: '#e11d48',
              color: 'white',
              padding: '0.2rem 0.6rem',
              borderRadius: '20px',
              fontWeight: '500',
              letterSpacing: '0.5px',
              animation: 'pulse 2s infinite'
            }}>
              Offline Demo Mode
            </span>
          )}
        </Link>

        {/* Controls block always aligned right: Language toggle + Hamburger toggle */}
        <div className="navbar-controls">
          {(!user || user.role !== 'admin') && (
            <button onClick={toggleLanguage} className="lang-toggle-btn">
              {language === 'en' ? 'अ/A (Hindi)' : 'A/अ (English)'}
            </button>
          )}

          {!user && !location.pathname.toLowerCase().startsWith('/login') && (
            <Link
              to="/login"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#ffffff',
                color: '#0f172a',
                padding: '0.5rem 1.1rem',
                borderRadius: '12px',
                fontSize: '0.88rem',
                fontWeight: '700',
                textDecoration: 'none',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#f1f5f9';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#ffffff';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '6px' }}>
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                <polyline points="10 17 15 12 10 7" />
                <line x1="15" y1="12" x2="3" y2="12" />
              </svg>
              {t('nav_login')}
            </Link>
          )}

          {/* Only show hamburger button if user is logged in to toggle active pages list */}
          {user && (
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="hamburger-btn"
              aria-label="Toggle Navigation Menu"
            >
              {menuOpen ? '✕' : '☰'}
            </button>
          )}
        </div>

        {user && (
          <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
              {user.role === 'admin' && (
                <>
                  <Link to="/admin-dashboard" className="navbar-item" onClick={() => setMenuOpen(false)}>
                    🛡️ Admin Dashboard
                  </Link>
                  <Link to="/staff-dashboard" className="navbar-item" onClick={() => setMenuOpen(false)}>
                    👥 {t('nav_staff_dashboard')}
                  </Link>
                  <Link to="/display" className="navbar-item" onClick={() => setMenuOpen(false)}>
                    📺 {t('nav_display')}
                  </Link>
                </>
              )}

              {user.role === 'doctor' && (
                <>
                  <Link to="/doctor-dashboard" className="navbar-item" onClick={() => setMenuOpen(false)}>
                    🩺 {t('nav_doctor_dashboard') || 'Doctor Dashboard'}
                  </Link>
                  <Link to="/display" className="navbar-item" onClick={() => setMenuOpen(false)}>
                    📺 {t('nav_display')}
                  </Link>
                </>
              )}

              {/* Bell Icon for Notifications (Patient only) */}
              {user.role !== 'admin' && (
                <div style={{ position: 'relative', display: 'inline-flex', marginLeft: '0.5rem', alignSelf: 'center' }} className="bell-dropdown-wrapper">
                  <button
                    onClick={() => setBellOpen(!bellOpen)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '6px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'background 0.2s ease',
                      position: 'relative'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={notifications.length > 0 ? '#f43f5e' : '#ffffff'} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ transition: 'stroke 0.3s ease' }}>
                      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                    </svg>
                    {notifications.length > 0 && (
                      <span style={{
                        position: 'absolute',
                        top: '2px',
                        right: '2px',
                        width: '16px',
                        height: '16px',
                        borderRadius: '50%',
                        background: '#e11d48',
                        color: '#fff',
                        fontSize: '0.65rem',
                        fontWeight: '800',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '1.5px solid #0f172a',
                        animation: 'pulse 2s infinite'
                      }}>{notifications.length}</span>
                    )}
                  </button>

                  {/* Bell Dropdown Panel */}
                  {bellOpen && (
                    <div style={{
                      position: 'absolute',
                      top: '44px',
                      right: '0px',
                      width: '320px',
                      maxHeight: '400px',
                      overflowY: 'auto',
                      background: '#0f172a',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '16px',
                      boxShadow: '0 12px 28px rgba(0, 0, 0, 0.45)',
                      padding: '1rem',
                      zIndex: '1000',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.75rem'
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.9rem', fontWeight: '800', color: '#ffffff' }}>🔔 Notifications</span>
                        {notifications.length > 0 && (
                          <button
                            onClick={markAllSeen}
                            style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', fontWeight: '700', cursor: 'pointer', transition: 'color 0.2s' }}
                            onMouseEnter={(e) => e.currentTarget.style.color = '#ffffff'}
                            onMouseLeave={(e) => e.currentTarget.style.color = 'rgba(255,255,255,0.5)'}
                          >Mark all read</button>
                        )}
                      </div>
                      <hr style={{ border: 'none', borderTop: '1px solid rgba(255, 255, 255, 0.08)', margin: '0' }} />
                      {notifications.length === 0 ? (
                        <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem', padding: '1.5rem 0', margin: 0 }}>No new notifications</p>
                      ) : (
                        notifications.map(n => (
                          <div key={n._id} style={{
                            padding: '0.75rem',
                            borderRadius: '10px',
                            background: n.status === 'approved' ? 'rgba(16, 185, 129, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                            border: n.status === 'approved' ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid rgba(239, 68, 68, 0.2)',
                          }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                              <div style={{ flex: 1 }}>
                                <p style={{ margin: '0 0 0.3rem', fontWeight: '700', fontSize: '0.85rem', color: n.status === 'approved' ? '#10b981' : '#f43f5e' }}>
                                  {n.status === 'approved' ? '✅ Approved' : '❌ Rejected'}
                                </p>
                                <p style={{ margin: 0, fontSize: '0.8rem', color: 'rgba(255,255,255,0.7)' }}>
                                  {n.patientName} — {n.doctorType}
                                </p>
                                {n.status === 'approved' && n.assignedToken && (
                                  <p style={{ margin: '0.25rem 0 0', fontSize: '0.8rem', fontWeight: '800', color: '#10b981' }}>Token #{n.assignedToken}</p>
                                )}
                                {n.status === 'rejected' && n.rejectionReason && (
                                  <p style={{ margin: '0.25rem 0 0', fontSize: '0.78rem', color: '#f43f5e' }}>Reason: {n.rejectionReason}</p>
                                )}
                              </div>
                              <button
                                onClick={() => markAsSeen(n._id)}
                                style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', fontSize: '0.7rem', cursor: 'pointer', whiteSpace: 'nowrap', fontWeight: '600', padding: '2px 6px', borderRadius: '6px', transition: 'all 0.2s' }}
                                onMouseEnter={(e) => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
                                onMouseLeave={(e) => { e.currentTarget.style.color = 'rgba(255,255,255,0.4)'; e.currentTarget.style.background = 'none'; }}
                              >✓ Read</button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* History Icon (Patient only) */}
              {user.role !== 'admin' && (
                <div style={{ position: 'relative', display: 'inline-flex', marginLeft: '0.25rem', alignSelf: 'center' }} className="history-dropdown-wrapper">
                  <button
                    onClick={() => setHistoryOpen(!historyOpen)}
                    style={{
                      background: 'none',
                      border: 'none',
                      cursor: 'pointer',
                      padding: '6px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      transition: 'background 0.2s ease',
                      position: 'relative'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                  </button>

                  {/* History Dropdown Panel */}
                  {historyOpen && (
                    <div style={{
                      position: 'absolute',
                      top: '44px',
                      right: '0px',
                      width: '320px',
                      maxHeight: '420px',
                      overflowY: 'auto',
                      background: '#0f172a',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '16px',
                      boxShadow: '0 12px 28px rgba(0, 0, 0, 0.45)',
                      padding: '1rem',
                      zIndex: '1000',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.75rem'
                    }}>
                      <span style={{ fontSize: '0.9rem', fontWeight: '800', color: '#ffffff' }}>📋 Appointment History</span>
                      <hr style={{ border: 'none', borderTop: '1px solid rgba(255, 255, 255, 0.08)', margin: '0' }} />
                      {history.length === 0 ? (
                        <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: '0.85rem', padding: '1.5rem 0', margin: 0 }}>No past appointments</p>
                      ) : (
                        history.map(h => (
                          <div key={h._id} style={{
                            padding: '0.65rem 0.75rem',
                            borderRadius: '10px',
                            background: 'rgba(255, 255, 255, 0.04)',
                            border: '1px solid rgba(255, 255, 255, 0.08)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '0.5rem'
                          }}>
                            <div style={{ flex: 1 }}>
                              <p style={{ margin: 0, fontWeight: '700', fontSize: '0.82rem', color: 'rgba(255,255,255,0.85)' }}>
                                {h.patientName} — {h.doctorType}
                              </p>
                              <p style={{ margin: '0.15rem 0 0', fontSize: '0.72rem', color: 'rgba(255,255,255,0.4)' }}>
                                {new Date(h.createdAt).toLocaleDateString()} • {new Date(h.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </p>
                            </div>
                            <span style={{
                              padding: '0.15rem 0.5rem',
                              borderRadius: '12px',
                              fontSize: '0.68rem',
                              fontWeight: '800',
                              textTransform: 'uppercase',
                              flexShrink: 0,
                              color: h.status === 'approved' ? '#10b981' : '#f43f5e',
                              background: h.status === 'approved' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                              border: h.status === 'approved' ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid rgba(239, 68, 68, 0.2)'
                            }}>
                              {h.status === 'approved' ? '✅ Approved' : '❌ Rejected'}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}
              {/* Profile dropdown trigger */}
              <div style={{ position: 'relative', display: 'inline-flex', marginLeft: '0.5rem', alignSelf: 'center' }} className="profile-dropdown-wrapper">
                <div
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    borderRadius: '50%',
                    border: '2px solid rgba(255, 255, 255, 0.25)',
                    transition: 'all 0.2s ease',
                    background: 'rgba(255, 255, 255, 0.08)',
                    width: '38px',
                    height: '38px',
                    position: 'relative',
                    overflow: 'visible'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.5)';
                    e.currentTarget.style.transform = 'scale(1.05)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.25)';
                    e.currentTarget.style.transform = 'scale(1)';
                  }}
                >
                  {user.profilePicture ? (
                    <img
                      src={user.profilePicture}
                      alt="User Avatar"
                      style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                    />
                  ) : (
                    <span style={{
                      fontSize: '0.95rem',
                      fontWeight: '800',
                      color: '#ffffff',
                      textTransform: 'uppercase'
                    }}>
                      {user.name.charAt(0)}
                    </span>
                  )}

                  {/* Status dot */}
                  <span style={{
                    position: 'absolute',
                    bottom: '-1px',
                    right: '-1px',
                    width: '10px',
                    height: '10px',
                    backgroundColor: '#10b981',
                    border: '1.5px solid #0f172a',
                    borderRadius: '50%'
                  }}></span>
                </div>

                {/* Dropdown Menu panel */}
                {dropdownOpen && (
                  <div style={{
                    position: 'absolute',
                    top: '48px',
                    right: '0px',
                    width: '260px',
                    background: '#0f172a',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '16px',
                    boxShadow: '0 12px 28px rgba(0, 0, 0, 0.45)',
                    padding: '1.1rem',
                    zIndex: '999',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.65rem'
                  }}>
                    {/* Header: User Information */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                      <span style={{ fontSize: '0.95rem', fontWeight: '800', color: '#ffffff' }}>
                        {user.name}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'rgba(255, 255, 255, 0.55)', wordBreak: 'break-all' }}>
                        {user.email}
                      </span>
                      <span style={{
                        fontSize: '0.7rem',
                        fontWeight: '800',
                        textTransform: 'uppercase',
                        padding: '0.2rem 0.55rem',
                        borderRadius: '20px',
                        width: 'fit-content',
                        color: user.role === 'admin' ? '#0ea5e9' : user.role === 'doctor' ? '#a855f7' : user.role === 'staff' ? '#eab308' : '#10b981',
                        backgroundColor: user.role === 'admin' ? 'rgba(14, 165, 233, 0.08)' : user.role === 'doctor' ? 'rgba(168, 85, 247, 0.08)' : user.role === 'staff' ? 'rgba(234, 179, 8, 0.08)' : 'rgba(16, 185, 129, 0.08)',
                        border: user.role === 'admin' ? '1px solid rgba(14, 165, 233, 0.15)' : user.role === 'doctor' ? '1px solid rgba(168, 85, 247, 0.15)' : user.role === 'staff' ? '1px solid rgba(234, 179, 8, 0.15)' : '1px solid rgba(16, 185, 129, 0.15)',
                        marginTop: '0.3rem'
                      }}>
                        {user.role === 'admin' ? 'Administrator' : user.role === 'doctor' ? 'Doctor' : user.role === 'staff' ? 'Staff' : 'Patient'}
                      </span>
                    </div>

                    <hr style={{ border: 'none', borderTop: '1px solid rgba(255, 255, 255, 0.08)', margin: '0.25rem 0' }} />

                    {/* Profile Settings Option */}
                    <Link
                      to="/profile-settings"
                      onClick={() => setDropdownOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        color: '#ffffff',
                        fontSize: '0.85rem',
                        fontWeight: '700',
                        textDecoration: 'none',
                        padding: '0.5rem 0.6rem',
                        borderRadius: '8px',
                        transition: 'background 0.2s ease',
                        cursor: 'pointer'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                      ⚙️ Profile Settings
                    </Link>

                    {/* Log Out Option */}
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        handleLogout();
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'rgba(255, 255, 255, 0.06)',
                        color: '#ffffff',
                        padding: '0.55rem 1rem',
                        borderRadius: '10px',
                        fontSize: '0.85rem',
                        fontWeight: '700',
                        border: '1.5px solid rgba(255, 255, 255, 0.2)',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        width: '100%',
                        marginTop: '0.25rem',
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = '#e11d48';
                        e.currentTarget.style.borderColor = '#e11d48';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                        e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}>
                        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                        <polyline points="16 17 21 12 16 7" />
                        <line x1="21" y1="12" x2="9" y2="12" />
                      </svg>
                      {t('nav_logout')}
                    </button>
                  </div>
                )}
              </div>
          </div>
        )}

      </div>
    </nav>
  );
}