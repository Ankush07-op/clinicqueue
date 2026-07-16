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

    // Home Page
    home_title: "Welcome to ClinicQueue Care",
    home_subtitle: "Providing compassionate, state-of-the-art medical care to our community. Skip the waiting room anxiety by checking in digitally and tracking your live queue status.",
    home_btn: "Check In Digitally",
    home_services: "Our Services",
    home_specialists: "Meet Our Specialists",
    service_1_title: "Routine Checkups",
    service_1_desc: "Comprehensive health evaluations and preventative care.",
    service_2_title: "Cardiology",
    service_2_desc: "Advanced heart health monitoring and consultations.",
    service_3_title: "Urgent Care",
    service_3_desc: "Immediate attention for non-life-threatening illnesses.",
    service_4_title: "Lab Testing",
    service_4_desc: "On-site blood work, x-rays, and quick diagnostics.",
    doc_1_specialty: "General Physician",
    doc_1_hours: "Mon - Fri | 9:00 AM - 4:00 PM",
    doc_2_specialty: "Cardiology",
    doc_2_hours: "Tue & Thu | 10:00 AM - 6:00 PM",
    doc_3_specialty: "Urgent Care",
    doc_3_hours: "Everyday | 24/7 On Call",

    // Display Page
    display_title: "Waiting Room Status",
    display_subtitle: "Please watch this board for your initials and token.",
    display_total_waiting: "Total Waiting",
    display_serving_title: "🟢 Now Serving",
    display_serving_empty: "All examination rooms are currently clearing.",
    display_token_prefix: "Token:",
    display_proceed: "Proceed Inside",
    display_next_title: "⏳ Up Next",
    display_next_empty: "No active waitlist at this time.",
    display_checked_in: "Checked In:",
    label_token_number: "Token Number:",
    label_estimated_wait: "Estimated Wait Time:",
    mins_label: "minutes",
    immediate_visit: "Immediate (Proceed Inside)",
    footer_emergency: "EMERGENCY HELPLINE: 102",
    footer_address: "Clinic Address",
    footer_address_val: "101, Medical Park, Clinic City, 400001",
    footer_hours: "Operating Hours",
    footer_hours_val: "Mon - Sun: 24 Hours Open",
    footer_copyright: "© 2026 ClinicQueue Care. All rights reserved. Secured under health data protection standards.",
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

    // Home Page
    home_title: "क्लीनिकक्यू केयर में आपका स्वागत है",
    home_subtitle: "हमारे समुदाय को दयालु, अत्याधुनिक चिकित्सा देखभाल प्रदान करना। डिजिटल रूप से चेक-इन करके और अपनी कतार की स्थिति को लाइव ट्रैक करके प्रतीक्षा कक्ष की चिंता से बचें।",
    home_btn: "डिजिटल चेक-इन करें",
    home_services: "हमारी सेवाएं",
    home_specialists: "हमारे विशेषज्ञों से मिलें",
    service_1_title: "नियमित जांच",
    service_1_desc: "व्यापक स्वास्थ्य मूल्यांकन और निवारक देखभाल।",
    service_2_title: "हृदय रोग",
    service_2_desc: "उन्नत हृदय स्वास्थ्य निगरानी और परामर्श।",
    service_3_title: "आपातकालीन देखभाल",
    service_3_desc: "गैर-जानलेवा बीमारियों के लिए तत्काल ध्यान।",
    service_4_title: "प्रयोगशाला परीक्षण",
    service_4_desc: "ऑन-साइट रक्त परीक्षण, एक्स-रे, और त्वरित निदान।",
    doc_1_specialty: "सामान्य चिकित्सक",
    doc_1_hours: "सोम - शुक्र | सुबह 9:00 - शाम 4:00",
    doc_2_specialty: "हृदय रोग विशेषज्ञ",
    doc_2_hours: "मंगल और गुरु | सुबह 10:00 - शाम 6:00",
    doc_3_specialty: "आपातकालीन सेवा",
    doc_3_hours: "हर दिन | 24 घंटे उपलब्ध",

    // Display Page
    display_title: "प्रतीक्षा कक्ष की स्थिति",
    display_subtitle: "कृपया अपने नाम के पहले अक्षर और टोकन के लिए इस बोर्ड को देखें।",
    display_total_waiting: "कुल प्रतीक्षा",
    display_serving_title: "🟢 अभी सेवा में",
    display_serving_empty: "सभी परीक्षण कक्ष वर्तमान में खाली हो रहे हैं।",
    display_token_prefix: "टोकन:",
    display_proceed: "अंदर जाएं",
    display_next_title: "⏳ अगला क्रम",
    display_next_empty: "इस समय कोई प्रतीक्षा सूची सक्रिय नहीं है।",
    display_checked_in: "चेक-इन का समय:",
    label_token_number: "टोकन नंबर:",
    label_estimated_wait: "अनुमानित प्रतीक्षा समय:",
    mins_label: "मिनट",
    immediate_visit: "तत्काल (अंदर जाएं)",
    footer_emergency: "आपातकालीन हेल्पलाइन: 102",
    footer_address: "क्लीनिक का पता",
    footer_address_val: "101, मेडिकल पार्क, क्लीनिक सिटी, 400001",
    footer_hours: "कार्य समय",
    footer_hours_val: "सोम - रवि: 24 घंटे खुला है",
    footer_copyright: "© 2026 क्लीनिकक्यू केयर। सर्वाधिकार सुरक्षित। स्वास्थ्य डेटा सुरक्षा मानकों के तहत सुरक्षित।",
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