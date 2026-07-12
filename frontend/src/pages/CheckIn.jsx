import { useState } from 'react';
import { useQueue } from '../context/QueueContext';

export default function CheckIn() {
  // 1. Hook into our global state to grab the function that adds patients
  const { addPatient } = useQueue();

  // 2. Local state to manage what the user types into the form
  const [name, setName] = useState('');
  const [encounterType, setEncounterType] = useState('General');
  
  // Local state to show a success message after they click submit
  const [isSubmitted, setIsSubmitted] = useState(false);

  // 3. The function that runs when the form is submitted
  const handleSubmit = (e) => {
    e.preventDefault(); // Stops the browser from refreshing the page

    if (!name.trim()) return; // Security check: don't submit if the name field is empty

    // 4. Send the form data to our global QueueContext
    addPatient({
      name: name,
      encounterType: encounterType,
    });

    // 5. Reset the form back to its default blank state
    setName('');
    setEncounterType('General');
    setIsSubmitted(true);

    // 6. Hide the success message after 3 seconds so the kiosk is ready for the next person
    setTimeout(() => {
      setIsSubmitted(false);
    }, 3000);
  };

  return (
    <div className="page-container">
      <h1>Patient Self Check-In</h1>
      <p style={{ marginBottom: '1.5rem', color: '#4b5563' }}>
        Please enter your details below to join the queue.
      </p>

      {/* If the form is submitted, show a success banner. Otherwise, show the form. */}
      {isSubmitted ? (
        <div style={{ padding: '1rem', backgroundColor: '#d1fae5', color: '#065f46', borderRadius: '6px' }}>
          <strong>Success!</strong> You have been added to the waitlist. Please take a seat.
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Name Input */}
          <div>
            <label htmlFor="name" style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.5rem' }}>
              Patient Name or Initials:
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Jane D."
              required
              style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '1rem' }}
            />
          </div>

          {/* Encounter Type Dropdown */}
          <div>
            <label htmlFor="type" style={{ display: 'block', fontWeight: 'bold', marginBottom: '0.5rem' }}>
              Reason for Visit:
            </label>
            <select
              id="type"
              value={encounterType}
              onChange={(e) => setEncounterType(e.target.value)}
              style={{ width: '100%', padding: '0.75rem', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '1rem', backgroundColor: 'white' }}
            >
              <option value="General">General Consultation</option>
              <option value="Follow-up">Follow-up Visit</option>
              <option value="Urgent">Urgent Care</option>
            </select>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            style={{ padding: '0.875rem', backgroundColor: '#2563eb', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '1rem', fontWeight: 'bold', marginTop: '0.5rem' }}
          >
            Check In Now
          </button>
        </form>
      )}
    </div>
  );
}