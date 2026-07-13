import { useState } from 'react';
import { useQueue } from '../context/QueueContext';

export default function Dashboard() {
  const { patients, updatePatientStatus } = useQueue();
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
    <div className="page-container" style={{ maxWidth: '1200px' }}>
      
      {/* Header with Privacy Toggle */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ color: 'var(--primary)', margin: 0 }}>Doctor Dashboard</h1>
        
        <button 
          onClick={() => setPrivacyMode(!privacyMode)}
          style={{
            display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem 1rem',
            backgroundColor: privacyMode ? 'var(--status-green)' : '#ef4444',
            color: 'white', border: 'none', borderRadius: '20px', cursor: 'pointer', fontWeight: 'bold'
          }}
        >
          {privacyMode ? '🔒 Privacy Mode: ON' : '🔓 Privacy Mode: OFF'}
        </button>
      </div>
      
      {/* RESPONSIVE GRID WRAPPER */}
      <div className="grid-layout">
        
        {/* LEFT SIDEBAR: Metrics */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ padding: '1.5rem', backgroundColor: '#e8f5e9', borderRadius: '8px', borderLeft: '4px solid var(--status-green)' }}>
            <h3 style={{ color: 'var(--status-green)', margin: 0 }}>In Progress</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: 'var(--text-dark)' }}>{inProgressPatients.length}</p>
          </div>
          
          <div style={{ padding: '1.5rem', backgroundColor: '#fff3e0', borderRadius: '8px', borderLeft: '4px solid var(--status-orange)' }}>
            <h3 style={{ color: 'var(--status-orange)', margin: 0 }}>Waiting</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: 'var(--text-dark)' }}>{waitingPatients.length}</p>
          </div>
          
          <div style={{ padding: '1.5rem', backgroundColor: '#e3f2fd', borderRadius: '8px', borderLeft: '4px solid var(--status-blue)' }}>
            <h3 style={{ color: 'var(--status-blue)', margin: 0 }}>Completed</h3>
            <p style={{ fontSize: '2.5rem', fontWeight: 'bold', margin: 0, color: 'var(--text-dark)' }}>{completedPatients.length}</p>
          </div>
        </div>

        {/* RIGHT MAIN AREA: Patient Queue */}
        <div>
          <h2 style={{ color: 'var(--text-dark)', marginBottom: '1rem' }}>Active Queue</h2>
          {patients.length === 0 ? (
            <p style={{ color: '#6b7280', fontStyle: 'italic' }}>No patients in the queue right now.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {patients.filter(p => p.status !== 'Completed').map((patient) => (
                <div 
                  key={patient.id} 
                  style={{ 
                    display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', alignItems: 'center', 
                    padding: '1.5rem', 
                    backgroundColor: patient.status === 'In Progress' ? '#f0fdf4' : '#f8fafc',
                    border: patient.status === 'In Progress' ? '1px solid var(--status-green)' : '1px solid #e2e8f0',
                    borderLeft: patient.status === 'In Progress' ? '4px solid var(--status-green)' : '4px solid var(--primary)',
                    borderRadius: '8px',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--text-dark)' }}>
                        {privacyMode ? maskName(patient.name) : patient.name}
                      </span>
                      <span style={{ backgroundColor: '#e2e8f0', padding: '0.25rem 0.5rem', borderRadius: '4px', fontSize: '0.875rem', fontWeight: 'bold', color: '#475569' }}>
                        Token: {patient.id.substring(0, 4).toUpperCase()}
                      </span>
                    </div>
                    <div style={{ color: '#475569', fontSize: '0.9rem', marginTop: '0.5rem' }}>
                      <p style={{ margin: '0 0 0.25rem 0' }}>📞 {privacyMode ? maskPhone(patient.phone) : (patient.phone || 'N/A')}</p>
                      <p style={{ margin: '0 0 0.25rem 0' }}>⚕️ Complaint: {privacyMode ? <span style={{ fontStyle: 'italic', color: '#94a3b8' }}>Hidden for privacy</span> : (patient.complaint || patient.encounterType)}</p>
                      <p style={{ margin: 0, fontSize: '0.8rem', color: '#94a3b8' }}>Checked in at {formatTime(patient.checkInTime)}</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', width: '100%', maxWidth: '200px' }}>
                    {patient.status === 'Waiting' && (
                      <button onClick={() => updatePatientStatus(patient.id, 'In Progress')} className="btn-primary" style={{ padding: '0.75rem' }}>
                        Start Visit
                      </button>
                    )}
                    {patient.status === 'In Progress' && (
                      <button onClick={() => updatePatientStatus(patient.id, 'Completed')} className="btn-primary" style={{ padding: '0.75rem', background: 'var(--status-blue)' }}>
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