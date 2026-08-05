import { useState } from 'react';
import { useNavigate, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export default function Login() {
  const { user, loginUser, registerUser } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  const params = new URLSearchParams(location.search);
  const redirectDoctor = params.get('redirectDoctor');

  // If user is already logged in, redirect to their portal
  if (user) {
    if (user.role === 'admin') {
      return <Navigate to="/admin-dashboard" replace />;
    } else if (user.role === 'doctor') {
      return <Navigate to="/doctor-dashboard" replace />;
    } else if (user.role === 'staff') {
      return <Navigate to="/staff-dashboard" replace />;
    } else {
      const target = redirectDoctor ? `/patient-dashboard?doctor=${redirectDoctor}` : '/patient-dashboard';
      return <Navigate to={target} replace />;
    }
  }

  // Mode & Form state
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Status handlers
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleForgotPassword = () => {
    if (!window.Swal) return;

    window.Swal.fire({
      title: 'Forgot Password?',
      text: 'Enter your registered email address to receive password reset instructions.',
      input: 'email',
      inputPlaceholder: 'Enter your email',
      showCancelButton: true,
      confirmButtonText: 'Submit',
      confirmButtonColor: '#0284c7',
      cancelButtonColor: '#64748b',
      showLoaderOnConfirm: true,
      preConfirm: async (email) => {
        try {
          const response = await fetch('http://localhost:5000/api/auth/forgot-password', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email })
          });
          const data = await response.json();
          if (!response.ok) {
            throw new Error(data.message || 'No account found with this email.');
          }
          return data;
        } catch (error) {
          window.Swal.showValidationMessage(error.message);
        }
      },
      allowOutsideClick: () => !window.Swal.isLoading()
    }).then((result) => {
      if (result.isConfirmed) {
        window.Swal.fire({
          icon: 'success',
          title: 'Reset Link Sent!',
          html: `We have sent password recovery instructions to <strong>${result.value.email}</strong>.<br><br><small style="color: #64748b;">(Note: In Offline/Demo mode, you can also log in using <strong>admin@clinic.com</strong> / <strong>admin123</strong>)</small>`,
          confirmButtonColor: '#0284c7'
        });
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      if (isRegister) {
        // Validation
        if (!name || !email || !mobile || !password || !confirmPassword) {
          throw new Error('All fields are required');
        }
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match');
        }
        
        await registerUser({ name, email, mobile, password, role: 'patient' });
        
        if (window.Swal) {
          window.Swal.fire({
            icon: 'success',
            title: 'Registration Successful!',
            text: 'Your account has been created. You can now log in.',
            confirmButtonColor: '#0284c7'
          });
        }

        setIsRegister(false); // Redirect immediately to login mode
        setPassword('');
        setConfirmPassword('');
      } else {
        // Login Logic (Role-free generic login)
        if (!email || !password) {
          throw new Error('Email and Password are required');
        }

        const res = await loginUser(email, password, rememberMe);
        if (res.success) {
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
              title: `Logged in as ${res.user.name}`
            });
          }

          // Dynamic routing based on authenticated user's role returned by backend
          if (res.user.role === 'admin') {
            navigate('/admin-dashboard');
          } else if (res.user.role === 'doctor') {
            navigate('/doctor-dashboard');
          } else if (res.user.role === 'staff') {
            navigate('/staff-dashboard');
          } else {
            const target = redirectDoctor ? `/patient-dashboard?doctor=${redirectDoctor}` : '/patient-dashboard';
            navigate(target);
          }
        }
      }
    } catch (err) {
      if (window.Swal) {
        window.Swal.fire({
          icon: 'error',
          title: 'Authentication Error',
          text: err.message || 'An error occurred. Please try again.',
          confirmButtonColor: '#0284c7'
        });
      } else {
        setError(err.message || 'An error occurred. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const toggleMode = () => {
    setError('');
    setSuccess('');
    setIsRegister(!isRegister);
  };

  return (
    <div className="page-container" style={{ maxWidth: '1000px', marginTop: '3.5rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2.5rem', padding: '1rem' }}>
      
      {/* Left Column: Visual Medical Welcome Display Panel */}
      <div style={{
        background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
        borderRadius: '24px',
        padding: '2.5rem',
        color: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        boxShadow: '0 20px 40px rgba(15, 23, 42, 0.15)',
        border: '1px solid rgba(255, 255, 255, 0.05)',
        minHeight: '400px'
      }}>
        <span style={{ fontSize: '3rem', marginBottom: '1.25rem' }}>🏥</span>
        <h2 style={{ fontSize: '2rem', fontWeight: '900', marginBottom: '1rem', letterSpacing: '-0.5px' }}>
          {t('login_left_title')}
        </h2>
        <p style={{ fontSize: '1rem', lineHeight: '1.6', color: '#94a3b8', marginBottom: '2rem' }}>
          {t('login_left_desc')}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '1.5rem' }}>⚡</span>
            <div>
              <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: '800' }}>{t('login_left_f1_title')}</h4>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#94a3b8' }}>{t('login_left_f1_desc')}</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '1.5rem' }}>🔊</span>
            <div>
              <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: '800' }}>{t('login_left_f2_title')}</h4>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#94a3b8' }}>{t('login_left_f2_desc')}</p>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '1.5rem' }}>📄</span>
            <div>
              <h4 style={{ margin: 0, fontSize: '0.92rem', fontWeight: '800' }}>{t('login_left_f3_title')}</h4>
              <p style={{ margin: 0, fontSize: '0.82rem', color: '#94a3b8' }}>{t('login_left_f3_desc')}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Glassmorphic Form Card */}
      <div className="checkin-container" style={{ margin: 0, padding: '2.5rem', width: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div className="checkin-header" style={{ marginBottom: '2rem', textAlign: 'center' }}>
          <h2 className="checkin-title">
            {isRegister ? t('btn_register') : t('btn_login')}
          </h2>
          <p className="checkin-subtitle">
            {isRegister ? t('register_subtitle') : t('login_subtitle')}
          </p>
        </div>

      {error && (
        <div style={{
          backgroundColor: 'rgba(225, 29, 72, 0.05)',
          border: '1.5px solid rgba(225, 29, 72, 0.15)',
          color: '#e11d48',
          padding: '1rem',
          borderRadius: '12px',
          fontSize: '0.95rem',
          fontWeight: '600',
          marginBottom: '1.5rem',
          textAlign: 'center'
        }}>
          ⚠️ {error}
        </div>
      )}

      {success && (
        <div style={{
          backgroundColor: 'rgba(16, 185, 129, 0.05)',
          border: '1.5px solid rgba(16, 185, 129, 0.15)',
          color: '#10b981',
          padding: '1rem',
          borderRadius: '12px',
          fontSize: '0.95rem',
          fontWeight: '600',
          marginBottom: '1.5rem',
          textAlign: 'center'
        }}>
          ✅ {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="checkin-form">
        
        {isRegister && (
          <div>
            <label className="form-label">{t('label_name')}</label>
            <input
              type="text"
              className="input-field"
              placeholder={t('placeholder_name')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
        )}

        <div>
          <label className="form-label">{t('label_email')}</label>
          <input
            type="email"
            className="input-field"
            placeholder="example@clinic.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        {isRegister && (
          <div>
            <label className="form-label">{t('label_mobile')}</label>
            <input
              type="tel"
              className="input-field"
              placeholder={t('placeholder_phone')}
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              required
            />
          </div>
        )}

        <div>
          <label className="form-label">{t('label_password')}</label>
          <div style={{ position: 'relative' }}>
            <input
              type={showPassword ? "text" : "password"}
              className="input-field"
              style={{ paddingRight: '2.75rem' }}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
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
              {showPassword ? (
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

        {isRegister && (
          <div>
            <label className="form-label">{t('label_confirm_password')}</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showConfirmPassword ? "text" : "password"}
                className="input-field"
                style={{ paddingRight: '2.75rem' }}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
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
        )}

         {!isRegister && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                type="checkbox"
                id="rememberMe"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{
                  width: '18px',
                  height: '18px',
                  accentColor: 'var(--primary)',
                  cursor: 'pointer'
                }}
              />
              <label htmlFor="rememberMe" style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', cursor: 'pointer', fontWeight: '500' }}>
                {t('label_remember_me')}
              </label>
            </div>
            
            <button
              type="button"
              onClick={handleForgotPassword}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--primary-dark)',
                fontSize: '0.9rem',
                fontWeight: '700',
                cursor: 'pointer',
                padding: '0',
                transition: 'color 0.2s ease'
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = '#0284c7'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--primary-dark)'}
            >
              {t('forgot_password')}
            </button>
          </div>
        )}

        <button 
          type="submit" 
          disabled={submitting} 
          className="btn-primary" 
          style={{ 
            marginTop: '1.5rem', 
            background: '#0f172a', 
            color: '#ffffff',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1.5rem',
            borderRadius: '12px',
            fontWeight: '700',
            fontSize: '1rem',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
            boxShadow: '0 4px 12px rgba(15, 23, 42, 0.15)',
            width: '100%'
          }}
          onMouseEnter={(e) => {
            if (!submitting) {
              e.currentTarget.style.background = '#1e293b';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }
          }}
          onMouseLeave={(e) => {
            if (!submitting) {
              e.currentTarget.style.background = '#0f172a';
              e.currentTarget.style.transform = 'translateY(0)';
            }
          }}
        >
          {submitting ? (
            'Processing...'
          ) : (
            <>
              {isRegister ? (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <line x1="19" y1="8" x2="19" y2="14" />
                    <line x1="22" y1="11" x2="16" y2="11" />
                  </svg>
                  {t('btn_register')}
                </>
              ) : (
                <>
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                    <polyline points="10 17 15 12 10 7" />
                    <line x1="15" y1="12" x2="3" y2="12" />
                  </svg>
                  {t('btn_login')}
                </>
              )}
            </>
          )}
        </button>

        <div style={{ textAlign: 'center', marginTop: '1.25rem' }}>
          <button
            type="button"
            onClick={toggleMode}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--primary)',
              fontSize: '0.95rem',
              fontWeight: '700',
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            {isRegister ? t('label_already_have_account') : t('label_need_account')}
          </button>
        </div>

      </form>
      </div>
    </div>
  );
}
