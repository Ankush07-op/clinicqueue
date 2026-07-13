import { useQueue } from '../context/QueueContext';

export default function Display() {
  const { patients } = useQueue();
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
    <div className="page-container" style={{ maxWidth: '1100px', backgroundColor: '#0f172a', color: '#f8fafc', padding: '2.5rem' }}>
      
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #334155', paddingBottom: '1.5rem', marginBottom: '2.5rem' }}>
        <div>
          <h1 style={{ color: 'var(--primary)', fontSize: '2.5rem', margin: 0 }}>Waiting Room Status</h1>
          <p style={{ color: '#94a3b8', marginTop: '0.25rem' }}>Please watch this board for your initials and token.</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ color: '#94a3b8', margin: 0, fontSize: '0.875rem', textTransform: 'uppercase' }}>Total Waiting</p>
          <p style={{ fontSize: '2.25rem', fontWeight: 'bold', margin: 0, color: 'var(--status-orange)' }}>{upNext.length}</p>
        </div>
      </div>

      {/* Auto-stacking Responsive Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2.5rem' }}>
        
        {/* NOW SERVING */}
        <div>
          <h2 style={{ color: 'var(--status-green)', fontSize: '1.75rem', marginBottom: '1.25rem', borderBottom: '1px solid #334155', paddingBottom: '0.5rem' }}>
            🟢 Now Serving
          </h2>
          {servingNow.length === 0 ? (
            <div style={{ padding: '2rem', backgroundColor: '#1e293b', borderRadius: '8px', textAlign: 'center', color: '#94a3b8' }}>
              All examination rooms are currently clearing.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {servingNow.map((patient) => (
                <div key={patient.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem', backgroundColor: 'var(--status-green)', color: 'white', borderRadius: '8px' }}>
                  <div>
                    <span style={{ fontSize: '2rem', fontWeight: 'bold', display: 'block' }}>{anonymizeName(patient.name)}</span>
                    <span style={{ fontSize: '1rem', opacity: 0.9 }}>Token: {patient.id.substring(0, 4).toUpperCase()}</span>
                  </div>
                  <span style={{ fontSize: '1rem', backgroundColor: 'rgba(0,0,0,0.2)', padding: '0.5rem 1rem', borderRadius: '20px' }}>
                    Proceed Inside
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* UP NEXT */}
        <div>
          <h2 style={{ color: 'var(--status-orange)', fontSize: '1.75rem', marginBottom: '1.25rem', borderBottom: '1px solid #334155', paddingBottom: '0.5rem' }}>
            ⏳ Up Next
          </h2>
          {upNext.length === 0 ? (
            <div style={{ padding: '2rem', backgroundColor: '#1e293b', borderRadius: '8px', textAlign: 'center', color: '#94a3b8' }}>
              No active waitlist at this time.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {upNext.map((patient) => (
                <div key={patient.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.25rem', backgroundColor: '#1e293b', borderRadius: '8px', border: '1px solid #334155' }}>
                  <div>
                    <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#f1f5f9', display: 'block' }}>{anonymizeName(patient.name)}</span>
                    <span style={{ color: 'var(--status-orange)', fontSize: '0.9rem' }}>Token: {patient.id.substring(0, 4).toUpperCase()}</span>
                  </div>
                  <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>
                    Checked In: {formatTime(patient.checkInTime)}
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