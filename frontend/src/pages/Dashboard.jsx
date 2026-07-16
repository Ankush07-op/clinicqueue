import { useState } from 'react';
import { useQueue } from '../context/QueueContext';
import { useLanguage } from '../context/LanguageContext';

export default function Dashboard() {
  const { patients, updatePatientStatus, getAverageWaitTime, getWaitTimeForPatient } = useQueue();
  const { t } = useLanguage(); // Bringing in the translator for the dashboard too!
  const [privacyMode, setPrivacyMode] = useState(true);

  const waitingPatients = patients.filter((p) => p.status === 'Waiting');
  const inProgressPatients = patients.filter((p) => p.status === 'In Progress');
  const completedPatients = patients.filter((p) => p.status === 'Completed');

  const formatTime = (isoString) => {
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const maskName = (fullName) => {
    if (!fullName) return '';
    return fullName.trim().split(' ').map((n) => `${n[0]}.`).join(' ');
  };

  const maskPhone = (phone) => {
    if (!phone) return 'N/A';
    return '******' + phone.slice(-4);
  };

  return (
    <div className="page-container dashboard-container">
      
      {/* Header with Privacy Toggle */}
      <div className="dashboard-header">
        <h1 className="dashboard-title">Doctor Dashboard</h1>
        
        {/* We keep the dynamic background color inline since it changes strictly via React state */}
        <button 
          onClick={() => setPrivacyMode(!privacyMode)}
          className="privacy-btn"
          style={{ backgroundColor: privacyMode ? 'var(--status-green)' : '#ef4444' }}
        >
          {privacyMode ? '🔒 Privacy Mode: ON' : '🔓 Privacy Mode: OFF'}
        </button>
      </div>
      
      {/* RESPONSIVE GRID WRAPPER */}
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
        </div>

        {/* RIGHT MAIN AREA: Patient Queue */}
        <div>
          <h2 className="section-title">Active Queue</h2>
          {patients.length === 0 ? (
            <p className="empty-state">No patients in the queue right now.</p>
          ) : (
            <div className="queue-list">
              {patients.filter(p => p.status !== 'Completed').map((patient) => (
                <div 
                  key={patient.id} 
                  className={`patient-card ${patient.status === 'In Progress' ? 'card-in-progress' : 'card-waiting'}`}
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
                      <p>⚕️ Complaint: {privacyMode ? <span className="privacy-hidden">Hidden for privacy</span> : (patient.complaint || patient.encounterType)}</p>
                      <p className="patient-time">
                        Checked in at {formatTime(patient.checkInTime)}
                        {patient.status === 'Waiting' && ` • Est. Wait: ${getWaitTimeForPatient(patient.id)}m`}
                      </p>
                    </div>
                  </div>

                  <div className="patient-actions">
                    {patient.status === 'Waiting' && (
                      <button onClick={() => updatePatientStatus(patient.id, 'In Progress')} className="btn-primary btn-action">
                        Start Visit
                      </button>
                    )}
                    {patient.status === 'In Progress' && (
                      <button onClick={() => updatePatientStatus(patient.id, 'Completed')} className="btn-primary btn-action btn-complete">
                        Complete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}