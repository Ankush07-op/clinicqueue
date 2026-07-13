import { Link } from 'react-router-dom';

export default function Home() {
  // Mock data for your clinic's doctors
  const doctors = [
    { id: 1, name: 'Dr. Sharma', specialty: 'General Physician', hours: 'Mon - Fri | 9:00 AM - 4:00 PM' },
    { id: 2, name: 'Dr. Patel', specialty: 'Cardiology', hours: 'Tue & Thu | 10:00 AM - 6:00 PM' },
    { id: 3, name: 'Dr. Singh', specialty: 'Urgent Care', hours: 'Everyday | 24/7 On Call' }
  ];

  // Mock data for clinic services
  const services = [
    { id: 1, title: 'Routine Checkups', icon: '🩺', desc: 'Comprehensive health evaluations and preventative care.' },
    { id: 2, title: 'Cardiology', icon: '❤️', desc: 'Advanced heart health monitoring and consultations.' },
    { id: 3, title: 'Urgent Care', icon: '🚑', desc: 'Immediate attention for non-life-threatening illnesses.' },
    { id: 4, title: 'Lab Testing', icon: '🧪', desc: 'On-site blood work, x-rays, and quick diagnostics.' }
  ];

  return (
    <div className="page-container" style={{ maxWidth: '1200px', backgroundColor: 'transparent', boxShadow: 'none' }}>
      
      {/* HERO SECTION */}
      <div style={{ backgroundColor: 'var(--bg-card)', padding: '3rem 2rem', borderRadius: '12px', textAlign: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.1)', marginBottom: '3rem' }}>
        <h1 style={{ color: 'var(--primary)', fontSize: '3rem', marginBottom: '1rem' }}>Welcome to ClinicQueue Care</h1>
        <p style={{ color: 'var(--text-dark)', fontSize: '1.2rem', maxWidth: '700px', margin: '0 auto 2rem auto', lineHeight: '1.6' }}>
          Providing compassionate, state-of-the-art medical care to our community. Skip the waiting room anxiety by checking in digitally and tracking your live queue status.
        </p>
        <Link to="/check-in" style={{ display: 'inline-block', backgroundColor: 'var(--primary)', color: 'white', padding: '1rem 2rem', borderRadius: '30px', textDecoration: 'none', fontWeight: 'bold', fontSize: '1.2rem', transition: 'transform 0.2s', boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)' }}>
          Book an Appointment
        </Link>
      </div>

      {/* SERVICES SECTION */}
      <div style={{ marginBottom: '3rem' }}>
        <h2 style={{ color: 'white', textAlign: 'center', marginBottom: '2rem', fontSize: '2rem' }}>Our Services</h2>
        {/* We use gridTemplateColumns with auto-fit to make this totally responsive */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
          {services.map(service => (
            <div key={service.id} style={{ backgroundColor: 'var(--bg-card)', padding: '2rem', borderRadius: '8px', textAlign: 'center', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>{service.icon}</div>
              <h3 style={{ color: 'var(--primary-dark)', marginBottom: '0.5rem' }}>{service.title}</h3>
              <p style={{ color: '#4b5563', fontSize: '0.95rem', lineHeight: '1.5' }}>{service.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* DOCTORS SCHEDULE SECTION */}
      <div>
        <h2 style={{ color: 'white', textAlign: 'center', marginBottom: '2rem', fontSize: '2rem' }}>Meet Our Specialists</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
          {doctors.map(doc => (
            <div key={doc.id} style={{ backgroundColor: 'var(--bg-card)', padding: '1.5rem', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '1.5rem', borderLeft: '4px solid var(--primary)' }}>
              <div style={{ width: '60px', height: '60px', backgroundColor: '#e0e7ff', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}>
                👨‍⚕️
              </div>
              <div>
                <h3 style={{ margin: '0 0 0.25rem 0', color: 'var(--text-dark)' }}>{doc.name}</h3>
                <p style={{ margin: '0 0 0.5rem 0', color: 'var(--primary)', fontWeight: 'bold', fontSize: '0.9rem' }}>{doc.specialty}</p>
                <p style={{ margin: 0, color: '#6b7280', fontSize: '0.85rem' }}>🕒 {doc.hours}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}