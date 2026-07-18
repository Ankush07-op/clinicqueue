import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useQueue } from '../context/QueueContext';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export default function CheckIn() {
  const { addPatient, getWaitTimeForPatient } = useQueue();
  const { t } = useLanguage();
  const { user } = useAuth();
  
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [encounterType, setEncounterType] = useState('General');
  const [complaint, setComplaint] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [checkedInPatient, setCheckedInPatient] = useState(null);

  // If user is not logged in, redirect to login page
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // If user is logged in, redirect to the patient portal dashboard
  return <Navigate to="/patient-dashboard" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !complaint.trim()) return;

    const patient = await addPatient({ name, phone, encounterType, complaint });
    if (patient) {
      setCheckedInPatient(patient);
      setName(''); 
      setPhone(''); 
      setEncounterType('General'); 
      setComplaint('');
      setIsSubmitted(true);
    }
  };

  return (
    <div className="page-container checkin-container">
      <div className="checkin-header">
        <h1 className="checkin-title">{t('checkin_title')}</h1>
        <p className="checkin-subtitle">{t('checkin_subtitle')}</p>
      </div>

      {isSubmitted && checkedInPatient ? (
        <div className="success-box" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', alignItems: 'center' }}>
          <h3 className="success-title" style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{t('success_title')}</h3>
          <p style={{ color: '#047857', fontWeight: '500' }}>{t('success_desc')}</p>
          
          {/* Glassmorphic Ticket Detail */}
          <div style={{
            background: 'rgba(255, 255, 255, 0.4)',
            border: '1px solid rgba(16, 185, 129, 0.2)',
            padding: '1.5rem',
            borderRadius: '12px',
            width: '100%',
            maxWidth: '320px',
            margin: '0.5rem 0',
            textAlign: 'left',
            boxShadow: '0 4px 12px rgba(0,0,0,0.02)'
          }}>
            <div style={{ marginBottom: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.9rem', color: '#065f46', fontWeight: '600' }}>{t('label_token_number')}</span>
              <span style={{ fontSize: '1.35rem', color: '#065f46', fontWeight: '800' }}>#{checkedInPatient.token}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '0.9rem', color: '#065f46', fontWeight: '600' }}>{t('label_estimated_wait')}</span>
              <span style={{ fontSize: '1.15rem', color: '#065f46', fontWeight: '800' }}>
                {getWaitTimeForPatient(checkedInPatient.id) > 0 
                  ? `${getWaitTimeForPatient(checkedInPatient.id)} ${t('mins_label')}`
                  : t('immediate_visit')}
              </span>
            </div>
          </div>
          
          <button 
            onClick={() => {
              setIsSubmitted(false);
              setCheckedInPatient(null);
            }} 
            className="btn-primary" 
            style={{ maxWidth: '240px', padding: '0.75rem 1.5rem', marginTop: '0.5rem' }}
          >
            {t('nav_checkin')} &rarr;
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="checkin-form">
          
          <div>
            <label htmlFor="name" className="form-label">{t('label_name')}</label>
            <input id="name" type="text" className="input-field" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('placeholder_name')} required />
          </div>

          <div>
            <label htmlFor="phone" className="form-label">{t('label_phone')}</label>
            <input id="phone" type="tel" className="input-field" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t('placeholder_phone')} required pattern="[0-9]{10}" />
          </div>

          <div>
            <label htmlFor="type" className="form-label">{t('label_type')}</label>
            <select id="type" className="input-field" value={encounterType} onChange={(e) => setEncounterType(e.target.value)}>
              <option value="General">{t('type_general')}</option>
              <option value="Follow-up">{t('type_followup')}</option>
              <option value="Urgent">{t('type_urgent')}</option>
            </select>
          </div>

          <div>
            <label htmlFor="complaint" className="form-label">{t('label_complaint')}</label>
            <textarea id="complaint" className="input-field textarea-field" value={complaint} onChange={(e) => setComplaint(e.target.value)} placeholder={t('placeholder_complaint')} required />
          </div>

          <button type="submit" className="btn-primary">
            {t('btn_submit')}
          </button>
        </form>
      )}
    </div>
  );
}