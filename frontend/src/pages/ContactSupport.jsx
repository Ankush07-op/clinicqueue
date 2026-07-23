import React, { useState } from 'react';
import PatientSidebar from '../components/PatientSidebar';
import { useAuth } from '../context/AuthContext';

export default function ContactSupport() {
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [category, setCategory] = useState('General Enquiry');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;

    if (window.Swal) {
      window.Swal.fire({
        icon: 'success',
        title: 'Message Sent!',
        text: 'Thank you for reaching out. Our support team will get back to you shortly.',
        confirmButtonColor: '#0284c7'
      });
    }

    setSubmitted(true);
    setSubject('');
    setMessage('');
  };

  return (
    <div className="patient-layout-full">
      <PatientSidebar />
      <div className="patient-main-content-full">
        <div className="page-container" style={{ margin: 0, width: '100%', maxWidth: '800px' }}>
          
          <div className="dashboard-header" style={{ marginBottom: '2rem' }}>
            <div>
              <h1 className="dashboard-title">💬 Contact & Support</h1>
              <p className="checkin-subtitle">Have questions or need assistance? Send a message to our clinic desk.</p>
            </div>
          </div>

          <div style={{
            background: 'rgba(255, 255, 255, 0.9)',
            borderRadius: '20px',
            padding: '2.5rem',
            border: '1.5px solid var(--border-color)',
            boxShadow: '0 8px 30px rgba(0,0,0,0.03)'
          }}>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              
              <div>
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={user?.name || ''}
                  disabled
                  style={{ background: '#f1f5f9', cursor: 'not-allowed' }}
                />
              </div>

              <div>
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="input-field"
                  value={user?.email || ''}
                  disabled
                  style={{ background: '#f1f5f9', cursor: 'not-allowed' }}
                />
              </div>

              <div>
                <label className="form-label">Category</label>
                <select
                  className="input-field"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  <option value="General Enquiry">General Enquiry</option>
                  <option value="Appointment Issue">Appointment / Queue Issue</option>
                  <option value="Technical Support">Technical / Website Bug</option>
                </select>
              </div>

              <div>
                <label className="form-label">Subject</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="Enter the subject of your query"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="form-label">Message / Details</label>
                <textarea
                  className="input-field textarea-field"
                  placeholder="Describe your issue or query in detail..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  rows={5}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ marginTop: '1rem' }}>
                ✉️ Send Message
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}
