import React from 'react';
import { createPortal } from 'react-dom';

export default function PatientPrescriptionModal({ patient, onClose }) {
  if (!patient || !patient.prescription) return null;

  const { diagnosis, medications, followUpDate } = patient.prescription;

  const handlePrint = () => {
    window.print();
  };

  const modalJSX = (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      width: '100vw',
      height: '100vh',
      background: 'rgba(15, 23, 42, 0.65)',
      backdropFilter: 'blur(8px)',
      WebkitBackdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 999999,
      padding: '1.5rem',
      animation: 'backdropFadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards'
    }}>
      <style>{`
        @keyframes backdropFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes modalPopIn {
          from { opacity: 0; transform: scale(0.92) translateY(16px); }
          to { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>

      <div style={{
        background: '#ffffff',
        borderRadius: '24px',
        maxWidth: '620px',
        width: '100%',
        boxShadow: '0 25px 60px -15px rgba(15, 23, 42, 0.35)',
        overflow: 'hidden',
        border: '1.5px solid var(--border-color)',
        animation: 'modalPopIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards'
      }}>
        {/* Header */}
        <div style={{
          background: 'linear-gradient(135deg, #0f172a, #1e293b)',
          color: '#ffffff',
          padding: '1.5rem 2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1.25rem', fontWeight: '800', letterSpacing: '-0.3px' }}>🏥 ClinicQueue Care</h3>
            <span style={{ fontSize: '0.8rem', color: '#0ea5e9', fontWeight: '600' }}>Official Digital Consultation Summary</span>
          </div>
          <button
            onClick={onClose}
            style={{
              background: 'rgba(255, 255, 255, 0.1)',
              border: 'none',
              color: '#ffffff',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              fontSize: '1.1rem',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background 0.2s ease'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
          >
            ✕
          </button>
        </div>

        {/* Prescription Body */}
        <div style={{ padding: '2rem' }}>
          
          {/* Patient Details Row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1rem',
            background: '#f8fafc',
            padding: '1.25rem',
            borderRadius: '16px',
            border: '1px solid var(--border-color)',
            marginBottom: '1.5rem'
          }}>
            <div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.5px' }}>PATIENT NAME</span>
              <p style={{ margin: '0.2rem 0 0', fontWeight: '800', fontSize: '1.05rem', color: 'var(--text-primary)' }}>{patient.name}</p>
            </div>
            <div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.5px' }}>TOKEN NUMBER</span>
              <p style={{ margin: '0.2rem 0 0', fontWeight: '800', fontSize: '1.05rem', color: 'var(--primary-dark)' }}>#{patient.token}</p>
            </div>
            <div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.5px' }}>ENCOUNTER TYPE</span>
              <p style={{ margin: '0.2rem 0 0', fontWeight: '700', fontSize: '0.92rem' }}>{patient.encounterType || 'General Consultation'}</p>
            </div>
            <div>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '0.5px' }}>VISIT DATE</span>
              <p style={{ margin: '0.2rem 0 0', fontWeight: '700', fontSize: '0.92rem' }}>{new Date().toLocaleDateString()}</p>
            </div>
          </div>

          {/* Diagnosis & Notes */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ margin: '0 0 0.5rem', color: 'var(--primary-dark)', fontSize: '0.95rem', fontWeight: '800' }}>🔬 Diagnosis / Clinical Notes</h4>
            <p style={{ background: '#ffffff', border: '1.5px solid var(--border-color)', padding: '0.85rem 1rem', borderRadius: '12px', margin: 0, fontSize: '0.92rem', color: 'var(--text-primary)', lineHeight: '1.5' }}>
              {diagnosis || 'Standard outpatient clinical evaluation completed.'}
            </p>
          </div>

          {/* Prescribed Medications Table */}
          <div style={{ marginBottom: '1.5rem' }}>
            <h4 style={{ margin: '0 0 0.5rem', color: 'var(--primary-dark)', fontSize: '0.95rem', fontWeight: '800' }}>💊 Prescribed Medications</h4>
            <div style={{ border: '1.5px solid var(--border-color)', borderRadius: '12px', overflow: 'hidden' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.88rem' }}>
                <thead>
                  <tr style={{ background: '#f1f5f9', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>
                    <th style={{ padding: '0.65rem 1rem', fontWeight: '800' }}>Medicine Name</th>
                    <th style={{ padding: '0.65rem 1rem', fontWeight: '800' }}>Dosage & Timing</th>
                  </tr>
                </thead>
                <tbody>
                  {medications && medications.length > 0 ? (
                    medications.map((med, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                        <td style={{ padding: '0.65rem 1rem', fontWeight: '700' }}>{med.name}</td>
                        <td style={{ padding: '0.65rem 1rem', color: 'var(--text-secondary)' }}>{med.dosage}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={2} style={{ padding: '0.75rem 1rem', color: 'var(--text-secondary)', fontStyle: 'italic' }}>
                        No special medications prescribed.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Follow Up Date */}
          {followUpDate && (
            <div style={{ background: 'rgba(14, 165, 233, 0.08)', padding: '0.85rem 1rem', borderRadius: '12px', border: '1px solid rgba(14, 165, 233, 0.2)', marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: '700', color: 'var(--primary-dark)', fontSize: '0.9rem' }}>📅 Recommended Follow-up Visit:</span>
              <span style={{ fontWeight: '800', color: 'var(--primary-dark)', fontSize: '0.95rem' }}>{followUpDate}</span>
            </div>
          )}

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
            <button
              onClick={onClose}
              style={{
                padding: '0.75rem 1.5rem',
                borderRadius: '12px',
                border: '1.5px solid #cbd5e1',
                background: '#f8fafc',
                color: '#475569',
                fontWeight: '700',
                fontSize: '0.9rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#e2e8f0';
                e.currentTarget.style.borderColor = '#94a3b8';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#f8fafc';
                e.currentTarget.style.borderColor = '#cbd5e1';
              }}
            >
              Close
            </button>
            <button
              onClick={handlePrint}
              style={{
                padding: '0.75rem 1.75rem',
                borderRadius: '12px',
                border: 'none',
                background: 'linear-gradient(135deg, #0ea5e9, #0284c7)',
                color: '#ffffff',
                fontWeight: '800',
                fontSize: '0.9rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                boxShadow: '0 6px 20px rgba(14, 165, 233, 0.35)',
                transition: 'all 0.2s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(14, 165, 233, 0.45)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 6px 20px rgba(14, 165, 233, 0.35)';
              }}
            >
              🖨️ Print / Save PDF
            </button>
          </div>

        </div>
      </div>
    </div>
  );

  return createPortal(modalJSX, document.body);
}
