import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    return localStorage.getItem('clinic_auth_token') || sessionStorage.getItem('clinic_auth_token') || null;
  });
  
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('clinic_auth_user') || sessionStorage.getItem('clinic_auth_user');
    try {
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  // 2. REGISTER: Sign up a new user
  const registerUser = async (userData) => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Registration failed');
      }
      return { success: true, data };
    } catch (error) {
      console.warn("⚠️ Registration connection error, trying offline memory fallback:", error.message);
      
      // FALLBACK Demo Store logic in LocalStorage
      const localUsers = JSON.parse(localStorage.getItem('clinic_fallback_users') || '[]');
      const userExists = localUsers.some(u => u.email === userData.email.toLowerCase().trim());
      
      if (userExists) {
        throw new Error('User already exists with this email (Offline Demo)');
      }

      const mockUser = {
        _id: 'local_user_' + Date.now(),
        id: 'local_user_' + Date.now(),
        name: userData.name,
        email: userData.email.toLowerCase().trim(),
        mobile: userData.mobile,
        password: userData.password, // Keep raw for simple demo check
        role: userData.role || 'patient',
        specialty: userData.specialty || '',
        profilePicture: ''
      };

      localUsers.push(mockUser);
      localStorage.setItem('clinic_fallback_users', JSON.stringify(localUsers));
      return { success: true, message: 'Registration successful (Offline Demo)' };
    }
  };

  // 3. LOGIN: Authenticate user
  const loginUser = async (email, password, rememberMe) => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      // Store credentials based on rememberMe checkbox choice
      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem('clinic_auth_token', data.token);
      storage.setItem('clinic_auth_user', JSON.stringify(data.user));

      setToken(data.token);
      setUser(data.user);
      return { success: true, user: data.user };
    } catch (error) {
      console.warn("⚠️ Login connection error, trying offline memory fallback:", error.message);
      
      // FALLBACK Demo validation
      const localUsers = JSON.parse(localStorage.getItem('clinic_fallback_users') || '[]');
      
      // Default offline admin check
      if (email === 'admin@clinic.com' && password === 'admin123') {
        const adminUser = { id: 'local_admin', name: 'Clinic Admin', email: 'admin@clinic.com', role: 'admin', mobile: '9999999999', profilePicture: '' };
        const mockToken = 'local_session_admin';
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem('clinic_auth_token', mockToken);
        storage.setItem('clinic_auth_user', JSON.stringify(adminUser));
        setToken(mockToken);
        setUser(adminUser);
        return { success: true, user: adminUser };
      }

      // Default offline doctor check - Dr. Sharma
      if (email === 'sharma@clinic.com' && password === 'sharma123') {
        const docUser = { id: 'mock_doc_sharma', name: 'Dr. Sharma', email: 'sharma@clinic.com', role: 'doctor', specialty: 'Dr. Sharma - General', mobile: '9876543210', profilePicture: '' };
        const mockToken = 'local_session_sharma';
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem('clinic_auth_token', mockToken);
        storage.setItem('clinic_auth_user', JSON.stringify(docUser));
        setToken(mockToken);
        setUser(docUser);
        return { success: true, user: docUser };
      }

      // Default offline doctor check - Dr. Patel
      if (email === 'patel@clinic.com' && password === 'patel123') {
        const docUser = { id: 'mock_doc_patel', name: 'Dr. Patel', email: 'patel@clinic.com', role: 'doctor', specialty: 'Dr. Patel - Cardio', mobile: '9876543211', profilePicture: '' };
        const mockToken = 'local_session_patel';
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem('clinic_auth_token', mockToken);
        storage.setItem('clinic_auth_user', JSON.stringify(docUser));
        setToken(mockToken);
        setUser(docUser);
        return { success: true, user: docUser };
      }

      // Check registered users
      const normalizedEmail = email.toLowerCase().trim();
      const userObj = localUsers.find(u => u.email === normalizedEmail);
      if (!userObj) {
        throw new Error('Invalid credentials or account does not exist (Offline Demo)');
      }

      if (userObj.password !== password) {
        throw new Error('Invalid credentials (Offline Demo)');
      }

      const clientUser = { id: userObj._id, name: userObj.name, email: userObj.email, role: userObj.role, specialty: userObj.specialty || '', mobile: userObj.mobile, profilePicture: userObj.profilePicture || '' };
      const mockToken = 'local_session_' + Date.now();
      const storage = rememberMe ? localStorage : sessionStorage;
      storage.setItem('clinic_auth_token', mockToken);
      storage.setItem('clinic_auth_user', JSON.stringify(clientUser));

      setToken(mockToken);
      setUser(clientUser);
      return { success: true, user: clientUser };
    }
  };

  // 4. LOGOUT: Clear active sessions
  const logoutUser = () => {
    localStorage.removeItem('clinic_auth_token');
    localStorage.removeItem('clinic_auth_user');
    sessionStorage.removeItem('clinic_auth_token');
    sessionStorage.removeItem('clinic_auth_user');
    setToken(null);
    setUser(null);
  };

  // 5. UPDATE PROFILE: Update user information
  const updateProfile = async (profileData) => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/update-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profileData),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Profile update failed');
      }

      // Sync active session details
      const activeStorage = localStorage.getItem('clinic_auth_token') ? localStorage : sessionStorage;
      activeStorage.setItem('clinic_auth_user', JSON.stringify(data.user));
      setUser(data.user);

      return { success: true, user: data.user };
    } catch (error) {
      console.warn("⚠️ Profile update connection error, trying offline memory fallback:", error.message);

      // FALLBACK Offline update
      const localUsers = JSON.parse(localStorage.getItem('clinic_fallback_users') || '[]');
      
      // Update local storage demo admin account
      if (profileData.userId === 'local_admin' || profileData.userId === 'mock_admin_1') {
        const updatedAdmin = { 
          id: profileData.userId, 
          name: profileData.name, 
          email: profileData.email, 
          role: 'admin',
          mobile: profileData.mobile,
          profilePicture: profileData.profilePicture !== undefined ? profileData.profilePicture : (user?.profilePicture || '')
        };
        const activeStorage = localStorage.getItem('clinic_auth_token') ? localStorage : sessionStorage;
        activeStorage.setItem('clinic_auth_user', JSON.stringify(updatedAdmin));
        setUser(updatedAdmin);
        return { success: true, user: updatedAdmin };
      }

      // Update regular registered client accounts
      const userIndex = localUsers.findIndex(u => u._id === profileData.userId || u.id === profileData.userId);
      if (userIndex === -1) {
        throw new Error('User account not found (Offline Demo)');
      }

      const localUser = localUsers[userIndex];

      // If changing password offline
      if (profileData.newPassword) {
        if (localUser.password !== profileData.currentPassword) {
          throw new Error('Incorrect current password (Offline Demo)');
        }
        localUser.password = profileData.newPassword;
      }

      localUser.name = profileData.name;
      localUser.email = profileData.email.toLowerCase().trim();
      localUser.mobile = profileData.mobile;
      if (profileData.profilePicture !== undefined) {
        localUser.profilePicture = profileData.profilePicture;
      }

      localUsers[userIndex] = localUser;
      localStorage.setItem('clinic_fallback_users', JSON.stringify(localUsers));

      const updatedUser = { 
        id: localUser._id || localUser.id, 
        name: localUser.name, 
        email: localUser.email, 
        role: localUser.role,
        mobile: localUser.mobile,
        profilePicture: localUser.profilePicture || ''
      };
      const activeStorage = localStorage.getItem('clinic_auth_token') ? localStorage : sessionStorage;
      activeStorage.setItem('clinic_auth_user', JSON.stringify(updatedUser));
      setUser(updatedUser);

      return { success: true, user: updatedUser };
    }
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, registerUser, loginUser, logoutUser, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
