import { useQueue } from '../context/QueueContext';

export default function Display() {
  // 1. Hook into the global queue data
  const { patients } = useQueue();

  // 2. Separate patients by their status for the layout splits
  const servingNow = patients.filter((p) => p.status === 'In Progress');
  const upNext = patients.filter((p) => p.status === 'Waiting');

  // 3. Privacy Masking Helper: Formats "Jane Doe" into "J. D."
  const anonymizeName = (fullName) => {
    if (!fullName) return '';
    const parts = fullName.trim().split(' ');
    if (parts.length === 1) return `${parts[0][0]}.`; // If single name, return initial
    return parts.map((name) => `${name[0]}.`).join(' '); // For multiple names, join initials
  };

  // 4. Time formatting helper
  const formatTime = (isoString) => {
    return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="page-container" style={{ maxWidth: '1100px', backgroundColor: '#0f172a', color: '#f8fafc', padding: '2.5rem', borderRadius: '12px' }}>
      
      {/* Header section with branding and live calculations */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #334155', paddingBottom: '1.5rem', marginBottom: '2.5rem' }}>
        <div>
          <h1 style={{ color: '#38bdf8', fontSize: '2.5rem', margin: 0 }}>Waiting Room Status</h1>
          <p style={{ color: '#94a3b8', marginTop: '0.25rem' }}>Please watch this board for your initials.</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ color: '#94a3b8', margin: 0, fontSize: '0.875rem', uppercase: 'true' }}>Total Waiting</p>
          <p style={{ fontSize: '2.25rem', fontWeight: 'bold', margin: 0, color: '#38bdf8' }}>{upNext.length}</p>
        </div>
      </div>

      {/* Main split-view layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2.5rem' }}>
        
        {/* LEFT COLUMN: NOW SERVING */}
        <div>
          <h2 style={{ color: '#4ade80', fontSize: '1.75rem', marginBottom: '1.25rem', borderBottom: '1px solid #334155', paddingBottom: '0.5rem' }}>
            🟢 Now Serving
          </h2>
          {servingNow.length === 0 ? (
            <div style={{ padding: '2rem', backgroundColor: '#1e293b', borderRadius: '8px', textAlign: 'center', color: '#94a3b8' }}>
              All examination rooms are currently clearing.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {servingNow.map((patient) => (
                <div key={patient.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1.5rem', backgroundColor: '#15803d', color: 'white', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.2)' }}>
                  <span style={{ fontSize: '2.25rem', fontWeight: 'bold', tracking: 'wide' }}>
                    {anonymizeName(patient.name)}
                  </span>
                  <span style={{ fontSize: '1rem', backgroundColor: '#166534', padding: '0.5rem 1rem', borderRadius: '20px' }}>
                    Proceed Inside
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: UP NEXT */}
        <div>
          <h2 style={{ color: '#38bdf8', fontSize: '1.75rem', marginBottom: '1.25rem', borderBottom: '1px solid #334155', paddingBottom: '0.5rem' }}>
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
                  <span style={{ fontSize: '1.75rem', fontWeight: 'bold', color: '#f1f5f9' }}>
                    {anonymizeName(patient.name)}
                  </span>
                  <span style={{ color: '#94a3b8', fontSize: '1rem' }}>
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