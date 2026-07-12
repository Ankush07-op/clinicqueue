import { createContext, useState, useContext } from 'react';

// 1. Create the Context (the empty bubble)
const QueueContext = createContext();

// 2. Create the Provider Component (the brain that manages the data)
export function QueueProvider({ children }) {
  // State: This holds our list of patients. 
  // We'll start with an empty array, but eventually, this will be fetched from your Node backend.
  const [patients, setPatients] = useState([]);

  // Action: Add a new patient to the queue
  const addPatient = (patientData) => {
    const newPatient = {
      id: crypto.randomUUID(), // Generates a unique temporary ID
      checkInTime: new Date().toISOString(),
      status: 'Waiting', // Default status
      ...patientData // Spreads in the name, encounter type, etc.
    };
    
    // Updates the state by taking the old list and adding the new patient to the end
    setPatients((prevPatients) => [...prevPatients, newPatient]);
  };

  // Action: Change a patient's status (e.g., 'Waiting' -> 'In Progress')
  const updatePatientStatus = (id, newStatus) => {
    setPatients((prevPatients) =>
      prevPatients.map((patient) =>
        patient.id === id ? { ...patient, status: newStatus } : patient
      )
    );
  };

  // 3. Expose the data and actions to the rest of the app
  return (
    <QueueContext.Provider value={{ patients, addPatient, updatePatientStatus }}>
      {children}
    </QueueContext.Provider>
  );
}

// 4. Custom Hook for easy access in our pages
export function useQueue() {
  return useContext(QueueContext);
}