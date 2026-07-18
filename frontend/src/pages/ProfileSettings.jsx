import { useState, useRef } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function ProfileSettings() {
  const { user, updateProfile } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Form states initialized with logged-in user data
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [profilePic, setProfilePic] = useState(user?.profilePicture || '');

  // Password change states
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const [submitting, setSubmitting] = useState(false);

  // If user is not logged in, redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Handle Profile Picture selection and convert to Base64
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check size limit (limit to 1.5MB to fit in LocalStorage/MongoDB easily)
    if (file.size > 1500000) {
      if (window.Swal) {
        window.Swal.fire({
          icon: 'error',
          title: 'File Too Large',
          text: 'Please select an image smaller than 1.5MB.',
          confirmButtonColor: '#0284c7'
        });
      }
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setProfilePic(reader.result); // Base64 string
    };
    reader.readAsDataURL(file);
  };

  const triggerUploadClick = () => {
    fileInputRef.current.click();
  };

  const handleRemovePhoto = () => {
    setProfilePic('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name.trim() || !email.trim() || !mobile.trim()) {
      if (window.Swal) {
        window.Swal.fire({
          icon: 'error',
          title: 'Validation Error',
          text: 'Name, Email, and Mobile fields are required.',
          confirmButtonColor: '#0284c7'
        });
      }
      return;
    }

    // Password change validation
    if (newPassword) {
      if (!currentPassword) {
        if (window.Swal) {
          window.Swal.fire({
            icon: 'error',
            title: 'Security Validation',
            text: 'Current password is required to set a new password.',
            confirmButtonColor: '#0284c7'
          });
        }
        return;
      }
      if (newPassword !== confirmPassword) {
        if (window.Swal) {
          window.Swal.fire({
            icon: 'error',
            title: 'Passwords Mismatch',
            text: 'New password and confirm password do not match.',
            confirmButtonColor: '#0284c7'
          });
        }
        return;
      }
    }

    setSubmitting(true);
    try {
      const result = await updateProfile({
        userId: user.id || user._id,
        name,
        email,
        mobile,
        profilePicture: profilePic,
        currentPassword: currentPassword || undefined,
        newPassword: newPassword || undefined
      });

      if (result.success) {
        if (window.Swal) {
          window.Swal.fire({
            icon: 'success',
            title: 'Profile Updated!',
            text: 'Your settings and avatar have been successfully updated.',
            confirmButtonColor: '#0284c7'
          });
        }
        
        // Reset password fields
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (error) {
      if (window.Swal) {
        window.Swal.fire({
          icon: 'error',
          title: 'Update Failed',
          text: error.message || 'Failed to update profile settings.',
          confirmButtonColor: '#0284c7'
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: '1000px', marginTop: '2.5rem', paddingBottom: '4rem' }}>
      
      {/* Page Header */}
      <div style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
        <h2 style={{ fontSize: '2.2rem', fontWeight: '800', color: 'var(--text-primary)', marginBottom: '0.25rem' }}>⚙️ Profile Settings</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1rem' }}>Manage your clinic profile details, security settings, and avatar representation</p>
      </div>

      {/* INSTAGRAM-STYLE PROFILE LAYOUT WRAPPER */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(280px, 1fr) 2fr',
        gap: '2rem',
        alignItems: 'start'
      }}>
        
        {/* LEFT COLUMN: Summary / Avatar card */}
        <div className="success-box" style={{ 
          background: '#ffffff', 
          border: '1.5px solid var(--border-color)', 
          padding: '2.5rem 1.5rem', 
          borderRadius: '24px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.04)',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}>
          {/* Circular Profile Photo Box */}
          <div 
            style={{ 
              position: 'relative',
              width: '130px',
              height: '130px',
              borderRadius: '50%',
              overflow: 'hidden',
              border: '4px solid var(--border-color)',
              boxShadow: '0 8px 16px rgba(0,0,0,0.06)',
              marginBottom: '1.5rem',
              cursor: 'pointer',
              background: '#f1f5f9'
            }}
            onClick={triggerUploadClick}
          >
            {profilePic ? (
              <img 
                src={profilePic} 
                alt="Profile Avatar" 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
              />
            ) : (
              <div style={{
                width: '100%',
                height: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '3rem',
                color: 'var(--text-secondary)',
                fontWeight: 'bold',
                background: '#e2e8f0'
              }}>
                {name.charAt(0).toUpperCase()}
              </div>
            )}
            
            {/* Hover overlay */}
            <div style={{
              position: 'absolute',
              top: 0, left: 0, right: 0, bottom: 0,
              background: 'rgba(0,0,0,0.4)',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              opacity: 0,
              transition: 'opacity 0.2s ease',
              fontSize: '0.8rem',
              fontWeight: '700'
            }}
            onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
            onMouseLeave={(e) => e.currentTarget.style.opacity = 0}
            >
              Change Photo
            </div>
          </div>

          {/* Invisible File Input */}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handlePhotoChange} 
            accept="image/*" 
            style={{ display: 'none' }} 
          />

          {/* Quick CTA to change photo */}
          <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <button 
              type="button" 
              onClick={triggerUploadClick}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--primary-dark)',
                fontSize: '0.85rem',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              Upload Photo
            </button>
            {profilePic && (
              <button 
                type="button" 
                onClick={handleRemovePhoto}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#e11d48',
                  fontSize: '0.85rem',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                Remove
              </button>
            )}
          </div>

          <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: '0 0 0.5rem 0', color: 'var(--text-primary)' }}>{name}</h3>
          
          {/* Role badge */}
          <span style={{
            fontSize: '0.75rem',
            fontWeight: '800',
            textTransform: 'uppercase',
            padding: '0.35rem 0.85rem',
            borderRadius: '20px',
            color: user.role === 'admin' ? '#0ea5e9' : '#10b981',
            backgroundColor: user.role === 'admin' ? 'rgba(14, 165, 233, 0.08)' : 'rgba(16, 185, 129, 0.08)',
            border: user.role === 'admin' ? '1px solid rgba(14, 165, 233, 0.15)' : '1px solid rgba(16, 185, 129, 0.15)',
            marginBottom: '1rem',
            display: 'inline-block'
          }}>
            🔑 {user.role === 'admin' ? 'Clinic Administrator' : 'Registered Patient'}
          </span>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5', margin: '0.5rem 0 0 0' }}>
            Registered email is <strong>{email}</strong>. Use the details forms to update profile.
          </p>
        </div>

        {/* RIGHT COLUMN: Settings Forms panel */}
        <div className="success-box" style={{ 
          background: '#ffffff', 
          border: '1.5px solid var(--border-color)', 
          padding: '2.5rem', 
          borderRadius: '24px',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.04)'
        }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Section 1: Personal Details */}
            <div>
              <h4 style={{ margin: '0 0 1.25rem 0', fontWeight: '800', fontSize: '1.1rem', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                📋 Personal Details
              </h4>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    className="input-field"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label className="form-label">Email Address (Login ID)</label>
                    <input
                      type="email"
                      className="input-field"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <label className="form-label">Mobile Number</label>
                    <input
                      type="tel"
                      className="input-field"
                      value={mobile}
                      onChange={(e) => setMobile(e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Change Password */}
            <div style={{ marginTop: '0.5rem' }}>
              <h4 style={{ margin: '0 0 1.25rem 0', fontWeight: '800', fontSize: '1.1rem', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                🔐 Change Password (Optional)
              </h4>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div>
                  <label className="form-label">Current Password</label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type={showCurrentPassword ? "text" : "password"}
                      className="input-field"
                      style={{ paddingRight: '2.75rem' }}
                      placeholder="••••••••"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                      style={{
                        position: 'absolute',
                        right: '12px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: '#64748b',
                        display: 'flex',
                        alignItems: 'center',
                        padding: '4px'
                      }}
                    >
                      {showCurrentPassword ? (
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                          <line x1="1" y1="1" x2="23" y2="23" />
                        </svg>
                      ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div>
                    <label className="form-label">New Password</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showNewPassword ? "text" : "password"}
                        className="input-field"
                        style={{ paddingRight: '2.75rem' }}
                        placeholder="••••••••"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        style={{
                          position: 'absolute',
                          right: '12px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#64748b',
                          display: 'flex',
                          alignItems: 'center',
                          padding: '4px'
                        }}
                      >
                        {showNewPassword ? (
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                            <line x1="1" y1="1" x2="23" y2="23" />
                          </svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="form-label">Confirm New Password</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        className="input-field"
                        style={{ paddingRight: '2.75rem' }}
                        placeholder="••••••••"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        style={{
                          position: 'absolute',
                          right: '12px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          color: '#64748b',
                          display: 'flex',
                          alignItems: 'center',
                          padding: '4px'
                        }}
                      >
                        {showConfirmPassword ? (
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                            <line x1="1" y1="1" x2="23" y2="23" />
                          </svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Submit Action block */}
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem', justifyContent: 'flex-end' }}>
              <button
                type="button"
                onClick={() => navigate(user.role === 'admin' ? '/doctor-dashboard' : '/patient-dashboard')}
                className="lang-toggle-btn"
                style={{ padding: '0.65rem 1.25rem', borderRadius: '10px' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary"
                style={{ 
                  padding: '0.65rem 1.5rem', 
                  width: 'auto', 
                  borderRadius: '10px',
                  background: '#0f172a',
                  color: '#ffffff',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  border: 'none',
                  cursor: 'pointer',
                  fontWeight: '700'
                }}
                onMouseEnter={(e) => {
                  if (!submitting) e.currentTarget.style.background = '#1e293b';
                }}
                onMouseLeave={(e) => {
                  if (!submitting) e.currentTarget.style.background = '#0f172a';
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                  <polyline points="17 21 17 13 7 13 7 21" />
                  <polyline points="7 3 7 8 15 8" />
                </svg>
                {submitting ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
          </form>
        </div>

      </div>

    </div>
  );
}
