import { useQueue } from '../context/QueueContext';

export default function Dashboard() {
  // 1. Pull in the patient data and the update function from our global state
  const { patients, updatePatientStatus } = useQueue();

  // 2. Calculate some quick metrics for the staff
  const waitingPatients = patients.filter((p) => p.status === 'Waiting');
  const inProgressPatients = patients.filter((p) => p.status === 'In Progress');
  const completedPatients = patients.filter((p) => p.status === 'Completed');

  // 3. Helper function to format the timestamp into readable time (e.g., "10:30 AM")
  const formatTime = (isoString) => {
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="page-container" style={{ maxWidth: '1000px' }}>
      <h1>Clinic Staff Dashboard</h1>
      
      {/* --- METRICS DASHBOARD --- */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ flex: 1, padding: '1rem', backgroundColor: '#eff6ff', borderRadius: '8px', borderLeft: '4px solid #3b82f6' }}>
          <h3 style={{ color: '#1e3a8a', margin: 0 }}>Waiting</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0 }}>{waitingPatients.length}</p>
        </div>
        <div style={{ flex: 1, padding: '1rem', backgroundColor: '#fef3c7', borderRadius: '8px', borderLeft: '4px solid #f59e0b' }}>
          <h3 style={{ color: '#92400e', margin: 0 }}>In Progress</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0 }}>{inProgressPatients.length}</p>
        </div>
        <div style={{ flex: 1, padding: '1rem', backgroundColor: '#d1fae5', borderRadius: '8px', borderLeft: '4px solid #10b981' }}>
          <h3 style={{ color: '#064e3b', margin: 0 }}>Completed</h3>
          <p style={{ fontSize: '2rem', fontWeight: 'bold', margin: 0 }}>{completedPatients.length}</p>
        </div>
      </div>

      {/* --- PATIENT QUEUE LIST --- */}
      <h2>Active Queue</h2>
      {patients.length === 0 ? (
        <p style={{ color: '#6b7280', fontStyle: 'italic' }}>No patients in the queue right now.</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
          {/* We only want to show patients who are NOT completed in the active queue */}
          {patients.filter(p => p.status !== 'Completed').map((patient) => (
            <div 
              key={patient.id} 
              style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                padding: '1rem', 
                backgroundColor: patient.status === 'In Progress' ? '#fffbeb' : '#f9fafb',
                border: patient.status === 'In Progress' ? '1px solid #fcd34d' : '1px solid #e5e7eb',
                borderRadius: '8px' 
              }}
            >
              {/* Patient Info */}
              <div>
                <p style={{ fontSize: '1.25rem', fontWeight: 'bold', margin: 0 }}>{patient.name}</p>
                <p style={{ color: '#4b5563', margin: 0, fontSize: '0.875rem' }}>
                  {patient.encounterType} • Checked in at {formatTime(patient.checkInTime)}
                </p>
              </div>

              {/* Action Buttons */}
              <div>
                {patient.status === 'Waiting' && (
                  <button 
                    onClick={() => updatePatientStatus(patient.id, 'In Progress')}
                    style={{ padding: '0.5rem 1rem', backgroundColor: '#f59e0b', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
                  >
                    Start Visit
                  </button>
                )}
                
                {patient.status === 'In Progress' && (
                  <button 
                    onClick={() => updatePatientStatus(patient.id, 'Completed')}
                    style={{ padding: '0.5rem 1rem', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
                  >
                    Complete
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}