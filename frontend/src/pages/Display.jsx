import React, { useEffect, useRef, useState } from 'react';
import { useQueue } from '../context/QueueContext';
import { useLanguage } from '../context/LanguageContext';

export default function Display() {
  const { patients, getWaitTimeForPatient } = useQueue();
  const { t, language } = useLanguage();
  const [audioEnabled, setAudioEnabled] = useState(true);
  const previousServingIdsRef = useRef([]);

  const servingNow = patients.filter((p) => p.status === 'In Progress');
  const upNext = patients.filter((p) => p.status === 'Waiting');
  const emergencyPatients = patients.filter((p) => p.isEmergency && (p.status === 'Waiting' || p.status === 'In Progress'));

  const anonymizeName = (fullName) => {
    if (!fullName) return '';
    return fullName.trim().split(' ').map((n) => `${n[0]}.`).join(' ');
  };

  const formatTime = (isoString) => {
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Text-to-Speech Voice Announcement
  const announceToken = (patient) => {
    if (!audioEnabled || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel(); // Stop ongoing speech

    const isHindi = language === 'hi';
    const text = isHindi
      ? `कृपया ध्यान दें। टोकन नंबर ${patient.token}, मरीज ${patient.name}, डॉक्टर के कमरे में आएं।`
      : `Attention please. Token number ${patient.token}, patient ${patient.name}, please proceed to the doctor consultation room.`;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9; // Slightly slower for clarity
    utterance.pitch = 1.0;
    utterance.lang = isHindi ? 'hi-IN' : 'en-US';

    window.speechSynthesis.speak(utterance);
  };

  // Watch servingNow to announce new tokens automatically
  useEffect(() => {
    const currentServingIds = servingNow.map(p => p.id);
    const newServing = servingNow.filter(p => !previousServingIdsRef.current.includes(p.id));

    if (newServing.length > 0) {
      announceToken(newServing[0]);
    }

    previousServingIdsRef.current = currentServingIds;
  }, [servingNow]);

  return (
    <div className="page-container display-container">
      
      {/* Top Banner with Audio Voice Toggle */}
      <div className="display-header">
        <div>
          <h1 className="display-title">{t('display_title')}</h1>
          <p className="display-subtitle">{t('display_subtitle')}</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          {/* Audio Voice Toggle Button */}
          <button
            onClick={() => setAudioEnabled(!audioEnabled)}
            style={{
              padding: '0.65rem 1.1rem',
              borderRadius: '12px',
              border: '1.5px solid rgba(255, 255, 255, 0.2)',
              background: audioEnabled ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
              color: '#ffffff',
              cursor: 'pointer',
              fontWeight: '700',
              fontSize: '0.88rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem'
            }}
            title="Toggle Voice Announcements"
          >
            <span>{audioEnabled ? '🔊 Audio Announcements On' : '🔇 Audio Muted'}</span>
          </button>

          <div className="display-stats">
            <p className="display-stats-label">{t('display_total_waiting')}</p>
            <p className="display-stats-value">{upNext.length}</p>
          </div>
        </div>
      </div>

      {/* Emergency Priority Alert Bar if Emergency Token Exists */}
      {emergencyPatients.length > 0 && (
        <div style={{
          background: 'linear-gradient(135deg, #ef4444, #dc2626)',
          color: '#ffffff',
          padding: '0.85rem 1.5rem',
          borderRadius: '16px',
          marginBottom: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          boxShadow: '0 8px 24px rgba(239, 68, 68, 0.3)',
          animation: 'pulse 1.8s infinite'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            <span style={{ fontSize: '1.5rem' }}>🚨</span>
            <div>
              <h4 style={{ margin: 0, fontWeight: '800', fontSize: '1rem' }}>EMERGENCY OVERRIDE IN PROGRESS</h4>
              <span style={{ fontSize: '0.82rem', opacity: 0.9 }}>Priority case being attended immediately.</span>
            </div>
          </div>
          <span style={{ background: '#ffffff', color: '#dc2626', fontWeight: '800', padding: '0.35rem 0.85rem', borderRadius: '10px', fontSize: '0.88rem' }}>
            Token #{emergencyPatients[0].token}
          </span>
        </div>
      )}

      {/* Auto-stacking Responsive Grid */}
      <div className="display-grid">
        
        {/* NOW SERVING */}
        <div>
          <h2 className="display-column-title title-green">
            {t('display_serving_title')}
          </h2>
          {servingNow.length === 0 ? (
            <div className="display-empty">
              {t('display_serving_empty')}
            </div>
          ) : (
            <div className="display-list">
              {servingNow.map((patient) => (
                <div key={patient.id} className="display-card-serving" style={{ position: 'relative' }}>
                  {patient.isEmergency && (
                    <span style={{
                      position: 'absolute', top: '-10px', right: '12px',
                      background: '#ef4444', color: '#fff', fontSize: '0.65rem',
                      fontWeight: '900', padding: '0.2rem 0.6rem', borderRadius: '8px',
                      letterSpacing: '0.5px'
                    }}>
                      EMERGENCY
                    </span>
                  )}
                  <div>
                    <span className="serving-name">{anonymizeName(patient.name)}</span>
                    <span className="serving-token">{t('display_token_prefix')} #{patient.token}</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <button
                      onClick={() => announceToken(patient)}
                      style={{
                        background: 'rgba(16, 185, 129, 0.15)', border: 'none',
                        color: '#10b981', padding: '0.4rem 0.65rem', borderRadius: '8px',
                        cursor: 'pointer', fontWeight: '700', fontSize: '0.75rem'
                      }}
                      title="Re-announce Token"
                    >
                      📢 Call
                    </button>
                    <span className="serving-badge">
                      {t('display_proceed')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* UP NEXT */}
        <div>
          <h2 className="display-column-title title-orange">
            {t('display_next_title')}
          </h2>
          {upNext.length === 0 ? (
            <div className="display-empty">
              {t('display_next_empty')}
            </div>
          ) : (
            <div className="display-list">
              {upNext.map((patient) => (
                <div key={patient.id} className="display-card-waiting">
                  <div>
                    <span className="waiting-name">
                      {patient.isEmergency && <span style={{ color: '#ef4444', marginRight: '4px' }}>🚨</span>}
                      {anonymizeName(patient.name)}
                    </span>
                    <span className="waiting-token">{t('display_token_prefix')} #{patient.token}</span>
                  </div>
                  <span className="waiting-time" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.2rem' }}>
                    <span>{t('display_checked_in')} {formatTime(patient.checkInTime)}</span>
                    <span style={{ color: patient.isEmergency ? '#ef4444' : 'var(--status-waiting)', fontWeight: 'bold' }}>
                      {patient.isEmergency ? '🚨 Immediate Priority' : `⏳ ${getWaitTimeForPatient(patient.id)} min`}
                    </span>
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}