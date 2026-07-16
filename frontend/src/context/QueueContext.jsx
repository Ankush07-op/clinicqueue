import { createContext, useState, useContext, useEffect } from 'react';

const QueueContext = createContext();

export function QueueProvider({ children }) {
  const [patients, setPatients] = useState([]);
  const [backendOnline, setBackendOnline] = useState(true);

  // 1. READ: Fetch all patients from the backend when the app loads
  const fetchPatients = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/patients');
      if (!response.ok) throw new Error('Network response was not ok');
      const data = await response.json();
      
      // MongoDB uses '_id', but our frontend expects 'id'. 
      const formattedData = data.map(p => ({ ...p, id: p._id }));
      setPatients(formattedData);
      setBackendOnline(true);
      // Sync local cache
      localStorage.setItem('clinic_queue_fallback', JSON.stringify(formattedData));
    } catch (error) {
      console.warn("⚠️ Backend API offline. Fetching from local storage fallback:", error.message);
      setBackendOnline(false);
      const cachedData = localStorage.getItem('clinic_queue_fallback');
      if (cachedData) {
        setPatients(JSON.parse(cachedData));
      }
    }
  };

  // Run the fetch function automatically once when the app starts
  useEffect(() => {
    fetchPatients();
  }, []);

  // 2. CREATE: Send a new patient to the backend
  const addPatient = async (patientData) => {
    try {
      const response = await fetch('http://localhost:5000/api/patients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patientData),
      });
      if (!response.ok) throw new Error('Failed to save to database');
      const newPatient = await response.json();
      
      const updatedList = [...patients, { ...newPatient, id: newPatient._id }];
      setPatients(updatedList);
      setBackendOnline(true);
      localStorage.setItem('clinic_queue_fallback', JSON.stringify(updatedList));
      return { ...newPatient, id: newPatient._id };
    } catch (error) {
      console.warn("⚠️ Backend API offline. Storing patient in local storage fallback:", error.message);
      setBackendOnline(false);
      
      // Calculate next sequential token for offline fallback
      const lastPatientObj = patients[patients.length - 1];
      const nextToken = lastPatientObj && lastPatientObj.token ? lastPatientObj.token + 1 : 1;

      // Generate a mock object structure for offline demo
      const mockPatient = {
        _id: 'local_' + Date.now(),
        id: 'local_' + Date.now(),
        ...patientData,
        token: nextToken,
        status: 'Waiting',
        checkInTime: new Date().toISOString()
      };
      const updatedList = [...patients, mockPatient];
      setPatients(updatedList);
      localStorage.setItem('clinic_queue_fallback', JSON.stringify(updatedList));
      return mockPatient;
    }
  };

  // 3. UPDATE: Change patient status (Waiting -> In Progress -> Completed)
  const updatePatientStatus = async (id, newStatus) => {
    try {
      const response = await fetch(`http://localhost:5000/api/patients/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!response.ok) throw new Error('Failed to update status');
      const updatedPatient = await response.json();

      // Update the patient in our React state
      const updatedList = patients.map((p) => 
        (p.id === id ? { ...updatedPatient, id: updatedPatient._id } : p)
      );
      setPatients(updatedList);
      setBackendOnline(true);
      localStorage.setItem('clinic_queue_fallback', JSON.stringify(updatedList));
    } catch (error) {
      console.warn("⚠️ Backend API offline. Updating patient status locally:", error.message);
      setBackendOnline(false);
      const updatedList = patients.map((p) => 
        (p.id === id ? { ...p, status: newStatus } : p)
      );
      setPatients(updatedList);
      localStorage.setItem('clinic_queue_fallback', JSON.stringify(updatedList));
    }
  };

  // 4. WAIT TIME UTILITIES
  const getAverageTime = (type) => {
    if (type === 'General') return 10;      // 10 minutes for General Physicians
    if (type === 'Follow-up') return 20;    // 20 minutes for Cardiology
    if (type === 'Urgent') return 15;       // 15 minutes for Urgent Care
    return 15;
  };

  const getWaitTimeForPatient = (patientId) => {
    const patient = patients.find(p => p.id === patientId);
    if (!patient || patient.status !== 'Waiting') return 0;

    // Filter patients of the same visit type who are currently waiting
    const sameTypeWaiting = patients.filter(
      p => p.status === 'Waiting' && p.encounterType === patient.encounterType
    );

    // Sort by check-in time (oldest check-in first)
    const sorted = sameTypeWaiting.sort((a, b) => new Date(a.checkInTime) - new Date(b.checkInTime));

    // Find the position index of our current patient
    const indexAhead = sorted.findIndex(p => p.id === patientId);
    if (indexAhead === -1) return 0;

    const tAvg = getAverageTime(patient.encounterType);
    return indexAhead * tAvg;
  };

  const getAverageWaitTime = () => {
    const waiting = patients.filter(p => p.status === 'Waiting');
    if (waiting.length === 0) return 0;
    const totalWait = waiting.reduce((acc, p) => acc + getWaitTimeForPatient(p.id), 0);
    return Math.round(totalWait / waiting.length);
  };

  return (
    <QueueContext.Provider value={{ 
      patients, 
      backendOnline, 
      addPatient, 
      updatePatientStatus, 
      fetchPatients,
      getWaitTimeForPatient,
      getAverageWaitTime
    }}>
      {children}
    </QueueContext.Provider>
  );
}

export function useQueue() {
  return useContext(QueueContext);
}