import { useState } from 'react';
import { useQueue } from '../context/QueueContext';
import { useLanguage } from '../context/LanguageContext'; // <-- Import the hook

export default function CheckIn() {
  const { addPatient } = useQueue();
  const { t } = useLanguage(); // <-- Grab the translator function
  
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [encounterType, setEncounterType] = useState('General');
  const [complaint, setComplaint] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !complaint.trim()) return;

    addPatient({ name, phone, encounterType, complaint });

    setName(''); setPhone(''); setEncounterType('General'); setComplaint('');
    setIsSubmitted(true);
    setTimeout(() => setIsSubmitted(false), 3000);
  };

  return (
    <div className="page-container" style={{ maxWidth: '500px' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ color: 'var(--primary)', marginBottom: '0.5rem' }}>{t('checkin_title')}</h1>
        <p style={{ color: '#4b5563' }}>{t('checkin_subtitle')}</p>
      </div>

      {isSubmitted ? (
        <div style={{ padding: '1.5rem', backgroundColor: '#e8f5e9', borderLeft: '4px solid var(--status-green)', borderRadius: '5px' }}>
          <h3 style={{ color: 'var(--status-green)', marginBottom: '0.5rem' }}>{t('success_title')}</h3>
          <p>{t('success_desc')}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          
          <div>
            <label htmlFor="name" style={{ fontWeight: 'bold' }}>{t('label_name')}</label>
            <input id="name" type="text" className="input-field" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('placeholder_name')} required />
          </div>

          <div>
            <label htmlFor="phone" style={{ fontWeight: 'bold' }}>{t('label_phone')}</label>
            <input id="phone" type="tel" className="input-field" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={t('placeholder_phone')} required pattern="[0-9]{10}" />
          </div>

          <div>
            <label htmlFor="type" style={{ fontWeight: 'bold' }}>{t('label_type')}</label>
            <select id="type" className="input-field" value={encounterType} onChange={(e) => setEncounterType(e.target.value)}>
              <option value="General">{t('type_general')}</option>
              <option value="Follow-up">{t('type_followup')}</option>
              <option value="Urgent">{t('type_urgent')}</option>
            </select>
          </div>

          <div>
            <label htmlFor="complaint" style={{ fontWeight: 'bold' }}>{t('label_complaint')}</label>
            <textarea id="complaint" className="input-field" value={complaint} onChange={(e) => setComplaint(e.target.value)} placeholder={t('placeholder_complaint')} required style={{ minHeight: '80px' }} />
          </div>

          <button type="submit" className="btn-primary">
            {t('btn_submit')}
          </button>
        </form>
      )}
    </div>
  );
}