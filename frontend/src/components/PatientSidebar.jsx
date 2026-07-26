import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useQueue } from '../context/QueueContext';
import { useLanguage } from '../context/LanguageContext';

export default function PatientSidebar() {
  const location = useLocation();
  const { user, logoutUser } = useAuth();
  const { patients } = useQueue();
  const { t } = useLanguage();
  const [appointments, setAppointments] = useState([]);

  // Load collapse state preference from localStorage
  const [isCollapsed, setIsCollapsed] = useState(() => {
    try {
      const saved = localStorage.getItem('clinic_sidebar_collapsed');
      return saved !== null ? JSON.parse(saved) : false;
    } catch {
      return false;
    }
  });

  // Sync patient appointments from localStorage to calculate live badges
  useEffect(() => {
    if (!user) return;
    const fetchAppts = () => {
      const local = JSON.parse(localStorage.getItem('clinic_appointments_' + user.id) || '[]');
      const shared = JSON.parse(localStorage.getItem('clinic_shared_appointments') || '[]');
      const userShared = shared.filter(a => a.userId === user.id);
      const combined = [...userShared, ...local];
      const unique = Array.from(new Map(combined.map(item => [item._id, item])).values());
      unique.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setAppointments(unique);
    };

    fetchAppts();
    const interval = setInterval(fetchAppts, 3000);
    return () => clearInterval(interval);
  }, [user]);

  const getActiveQueueItem = (appt) => {
    if (appt.status !== 'approved' || !appt.assignedToken) return null;
    return patients.find(p => p.token === appt.assignedToken && p.status !== 'Completed');
  };

  const activeCount = appointments.filter(a => a.status === 'pending' || (a.status === 'approved' && a.assignedToken && getActiveQueueItem(a))).length;

  const toggleSidebar = () => {
    setIsCollapsed(prev => {
      const nextState = !prev;
      localStorage.setItem('clinic_sidebar_collapsed', JSON.stringify(nextState));
      return nextState;
    });
  };

  const mainNavItems = [
    {
      label: t('nav_patient_dashboard'),
      path: '/patient-dashboard',
      badge: null,
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      )
    },
    {
      label: t('nav_services'),
      path: '/services',
      badge: 'All',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
        </svg>
      )
    },
    {
      label: t('nav_live_ticket'),
      path: '/live-ticket',
      badge: activeCount > 0 ? `${activeCount} Active` : null,
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v2z" />
          <path d="M13 5v14" strokeDasharray="2 2" />
        </svg>
      )
    },
    {
      label: t('nav_public_display'),
      path: '/display',
      badge: 'Screen',
      icon: (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
          <line x1="8" y1="21" x2="16" y2="21" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
      )
    }
  ];

  const supportNavItems = [
    {
      label: t('nav_ai_assistant'),
      path: '/ai-assistant',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z" />
          <path d="M12 6a6 6 0 0 0-6 6" />
        </svg>
      )
    },
    {
      label: t('nav_contact_support'),
      path: '/contact',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        </svg>
      )
    },
    {
      label: t('nav_feedback'),
      path: '/feedback',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
        </svg>
      )
    },
    {
      label: t('nav_faq'),
      path: '/faqs',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
          <line x1="12" y1="17" x2="12.01" y2="17" />
        </svg>
      )
    },
    {
      label: t('nav_profile_settings'),
      path: '/profile-settings',
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .06-2.83l-.06-.06a1.65 1.65 0 0 0-.33-1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
      )
    }
  ];

  return (
    <aside className={`patient-sidebar-full ${isCollapsed ? 'collapsed' : ''}`}>
      {/* Sidebar Header / Brand Header */}
      <div className="sidebar-brand-header">
        {!isCollapsed && (
          <div className="sidebar-brand-left">
            <div className="brand-logo-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
              </svg>
            </div>
            <div className="brand-text">
              <span className="brand-name">ClinicQueue</span>
              <span className="brand-sub">{t('sidebar_patient_portal')}</span>
            </div>
          </div>
        )}

        {/* Toggle Minimize/Maximize Button */}
        <button
          className="sidebar-toggle-btn"
          onClick={toggleSidebar}
          title={isCollapsed ? "Maximize Sidebar" : "Minimize Sidebar"}
          aria-label="Toggle Sidebar"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ transform: isCollapsed ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.3s ease' }}
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
      </div>

      {/* Sidebar User Profile Card */}
      <div className="sidebar-user-card" title={isCollapsed ? user?.name || 'Patient' : ''}>
        <div className="sidebar-avatar">
          {user?.profilePicture ? (
            <img src={user.profilePicture} alt={user.name} />
          ) : (
            <span>{user?.name ? user.name.charAt(0).toUpperCase() : 'P'}</span>
          )}
        </div>
        {!isCollapsed && (
          <div className="sidebar-user-info">
            <h4 className="sidebar-username">{user?.name || 'Patient User'}</h4>
            <span className="sidebar-user-email">{user?.email || 'patient@clinic.com'}</span>
          </div>
        )}
      </div>

      {/* Main Navigation List */}
      <nav className="sidebar-nav">
        {!isCollapsed && <div className="sidebar-section-title">{t('sidebar_portal_nav')}</div>}
        <ul className="sidebar-menu">
          {mainNavItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`sidebar-link ${isActive ? 'active' : ''}`}
                  title={isCollapsed ? item.label : ''}
                >
                  <span className="sidebar-link-icon">{item.icon}</span>
                  {!isCollapsed && <span className="sidebar-link-label">{item.label}</span>}
                  {!isCollapsed && item.badge && (
                    <span className={`sidebar-link-badge ${item.badge.includes('Active') ? 'badge-live' : 'badge-screen'}`} style={{ animation: item.badge.includes('Active') ? 'pulseGlow 1.8s infinite' : 'none' }}>
                      {item.badge}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {!isCollapsed && <div className="sidebar-section-title" style={{ marginTop: '1.5rem' }}>{t('sidebar_help_support')}</div>}
        <ul className="sidebar-menu" style={{ marginTop: isCollapsed ? '0.75rem' : '0' }}>
          {supportNavItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`sidebar-link ${isActive ? 'active' : ''}`}
                  title={isCollapsed ? item.label : ''}
                >
                  <span className="sidebar-link-icon">{item.icon}</span>
                  {!isCollapsed && <span className="sidebar-link-label">{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Sidebar Footer / Logout Button */}
      <div className="sidebar-footer">
        <button
          onClick={logoutUser}
          className="sidebar-logout-btn"
          title={isCollapsed ? "Sign Out" : ""}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
          {!isCollapsed && <span>{t('nav_logout')}</span>}
        </button>
      </div>
    </aside>
  );
}
