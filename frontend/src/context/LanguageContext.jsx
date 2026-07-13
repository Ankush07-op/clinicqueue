import { createContext, useState, useContext } from 'react';

const LanguageContext = createContext();

// Our translation dictionary
const translations = {
  en: {
    // Navbar
    nav_home: "Home",
    nav_checkin: "Patient Check-In",
    nav_dashboard: "Staff Dashboard",
    nav_display: "Public Display",
    
    // Check-In Form
    checkin_title: "Patient Check-In",
    checkin_subtitle: "Enter your details to join the queue.",
    label_name: "Full Name:",
    placeholder_name: "e.g., Jane Doe",
    label_phone: "Mobile Number:",
    placeholder_phone: "10-digit number",
    label_type: "Doctor / Visit Type:",
    type_general: "Dr. Sharma - General",
    type_followup: "Dr. Patel - Cardio",
    type_urgent: "Urgent Care",
    label_complaint: "Reason for Visit / Symptoms:",
    placeholder_complaint: "Briefly describe symptoms...",
    btn_submit: "Check In Now",
    success_title: "✅ Check-In Complete!",
    success_desc: "You are now in the queue. Please take a seat.",
  },
  hi: {
    // Navbar
    nav_home: "होम",
    nav_checkin: "मरीज़ चेक-इन",
    nav_dashboard: "स्टाफ डैशबोर्ड",
    nav_display: "सार्वजनिक डिस्प्ले",

    // Check-In Form
    checkin_title: "मरीज़ चेक-इन",
    checkin_subtitle: "कतार में शामिल होने के लिए अपना विवरण दर्ज करें।",
    label_name: "पूरा नाम:",
    placeholder_name: "जैसे, राहुल कुमार",
    label_phone: "मोबाइल नंबर:",
    placeholder_phone: "10-अंकों का नंबर",
    label_type: "डॉक्टर / भेंट का प्रकार:",
    type_general: "डॉ. शर्मा - सामान्य",
    type_followup: "डॉ. पटेल - हृदय रोग",
    type_urgent: "आपातकालीन देखभाल",
    label_complaint: "आने का कारण / लक्षण:",
    placeholder_complaint: "लक्षणों का संक्षेप में वर्णन करें...",
    btn_submit: "अभी चेक-इन करें",
    success_title: "✅ चेक-इन पूरा हुआ!",
    success_desc: "अब आप कतार में हैं। कृपया बैठ जाएं।",
  }
};

export function LanguageProvider({ children }) {
  // Default language is English ('en')
  const [language, setLanguage] = useState('en');

  // Toggle function
  const toggleLanguage = () => {
    setLanguage((prevLang) => (prevLang === 'en' ? 'hi' : 'en'));
  };

  // Translation function: looks up the word in the dictionary
  const t = (key) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

// Custom hook to use language easily in any file
export function useLanguage() {
  return useContext(LanguageContext);
}