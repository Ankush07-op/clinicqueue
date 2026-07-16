import { useQueue } from '../context/QueueContext';
import { useLanguage } from '../context/LanguageContext';

export default function Display() {
  const { patients, getWaitTimeForPatient } = useQueue();
  const { t } = useLanguage();
  
  const servingNow = patients.filter((p) => p.status === 'In Progress');
  const upNext = patients.filter((p) => p.status === 'Waiting');

  const anonymizeName = (fullName) => {
    if (!fullName) return '';
    return fullName.trim().split(' ').map((n) => `${n[0]}.`).join(' ');
  };

  const formatTime = (isoString) => {
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="page-container display-container">
      
      <div className="display-header">
        <div>
          <h1 className="display-title">{t('display_title')}</h1>
          <p className="display-subtitle">{t('display_subtitle')}</p>
        </div>
        <div className="display-stats">
          <p className="display-stats-label">{t('display_total_waiting')}</p>
          <p className="display-stats-value">{upNext.length}</p>
        </div>
      </div>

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
                <div key={patient.id} className="display-card-serving">
                  <div>
                    <span className="serving-name">{anonymizeName(patient.name)}</span>
                    <span className="serving-token">{t('display_token_prefix')} #{patient.token}</span>
                  </div>
                  <span className="serving-badge">
                    {t('display_proceed')}
                  </span>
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
                    <span className="waiting-name">{anonymizeName(patient.name)}</span>
                    <span className="waiting-token">{t('display_token_prefix')} #{patient.token}</span>
                  </div>
                  <span className="waiting-time" style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.2rem' }}>
                    <span>{t('display_checked_in')} {formatTime(patient.checkInTime)}</span>
                    <span style={{ color: 'var(--status-waiting)', fontWeight: 'bold' }}>
                      ⏳ {getWaitTimeForPatient(patient.id)} min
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