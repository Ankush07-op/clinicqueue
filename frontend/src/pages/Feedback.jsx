import React, { useState } from 'react';
import PatientSidebar from '../components/PatientSidebar';
import { useAuth } from '../context/AuthContext';

export default function Feedback() {
  const { user } = useAuth();
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [feedbackType, setFeedbackType] = useState('Clinic Experience');
  const [comments, setComments] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!comments.trim()) return;
    setSubmitting(true);

    if (window.Swal) {
      window.Swal.fire({
        icon: 'success',
        title: 'Thank You for Your Feedback! 🌟',
        text: 'Your valuable suggestions help us improve our healthcare queue experience.',
        confirmButtonColor: '#0284c7'
      });
    }

    setComments('');
    setRating(5);
    setSubmitting(false);
  };

  return (
    <div className="patient-layout-full">
      <PatientSidebar />
      <div className="patient-main-content-full">
        <div className="page-container" style={{ margin: 0, width: '100%', maxWidth: '800px' }}>
          
          <div className="dashboard-header" style={{ marginBottom: '2rem' }}>
            <div>
              <h1 className="dashboard-title">💡 Feedback & Suggestions</h1>
              <p className="checkin-subtitle">We value your opinion! Tell us how we can make your clinic visit even better.</p>
            </div>
          </div>

          <div style={{
            background: '#ffffff',
            borderRadius: '20px',
            padding: '2.5rem',
            border: '1.5px solid var(--border-color)',
            boxShadow: '0 8px 30px rgba(0,0,0,0.03)'
          }}>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* Star Rating Section */}
              <div style={{ textAlign: 'center', padding: '1rem', background: '#f8fafc', borderRadius: '16px', border: '1px solid var(--border-color)' }}>
                <label className="form-label" style={{ display: 'block', marginBottom: '0.75rem' }}>How was your overall experience?</label>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem' }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        fontSize: '2.2rem',
                        cursor: 'pointer',
                        color: star <= (hoverRating || rating) ? '#f59e0b' : '#cbd5e1',
                        transition: 'transform 0.15s ease, color 0.15s ease'
                      }}
                    >
                      ★
                    </button>
                  ))}
                </div>
                <p style={{ margin: '0.5rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)', fontWeight: '600' }}>
                  {rating === 5 ? ' Excellent 😄' : rating === 4 ? ' Good 🙂' : rating === 3 ? ' Average 😐' : rating === 2 ? ' Poor 🙁' : ' Very Bad 😠'}
                </p>
              </div>

              {/* Feedback Type */}
              <div>
                <label className="form-label">Feedback Category</label>
                <select
                  className="input-field"
                  value={feedbackType}
                  onChange={(e) => setFeedbackType(e.target.value)}
                >
                  <option value="Clinic Experience">Clinic Visit & Reception Experience</option>
                  <option value="Doctor & Staff">Doctor & Staff Behavior</option>
                  <option value="Queue & Waiting">Queue Waiting Time & Live Ticket</option>
                  <option value="App & Website">App UI / Website Usability</option>
                  <option value="General Suggestion">General Suggestion</option>
                </select>
              </div>

              {/* Detailed Comments */}
              <div>
                <label className="form-label">Your Feedback & Suggestions</label>
                <textarea
                  className="input-field textarea-field"
                  placeholder="Share your thoughts, suggestions, or areas where we can improve..."
                  value={comments}
                  onChange={(e) => setComments(e.target.value)}
                  required
                  rows={5}
                />
              </div>

              <button type="submit" disabled={submitting} className="btn-primary" style={{ marginTop: '0.5rem' }}>
                {submitting ? 'Submitting...' : '✨ Submit Feedback'}
              </button>
            </form>
          </div>

        </div>
      </div>
    </div>
  );
}
