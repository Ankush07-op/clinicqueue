import React, { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useQueue } from '../context/QueueContext';

export default function ClinicAiAssistant() {
  const { language } = useLanguage();
  const { patients } = useQueue();
  const location = useLocation();
  const isHindi = language === 'hi';

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: isHindi
        ? 'नमस्ते! मैं ClinicQueue AI असिस्टेंट हूँ। मैं क्लिनिक टोकन, प्रतीक्षा समय या चेक-इन में आपकी क्या सहायता कर सकता हूँ?'
        : 'Hello! I am ClinicQueue AI Assistant. How can I help you with clinic tokens, wait times, or check-in today?'
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);
  const chatbotRef = useRef(null);

  // Auto-open chatbot drawer if user navigates to /ai-assistant
  useEffect(() => {
    if (location.pathname === '/ai-assistant') {
      setIsOpen(true);
    }
  }, [location.pathname]);

  // Click outside area to close chatbot
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (
        isOpen &&
        chatbotRef.current &&
        !chatbotRef.current.contains(e.target) &&
        !e.target.closest('button[aria-label="Toggle AI Assistant"]')
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [isOpen]);

  const quickPrompts = isHindi
    ? [
        "प्रतीक्षा समय कैसे चेक करें?",
        "परिवार के सदस्य का चेक-इन कैसे करें?",
        "डॉ. शर्मा की विशेषज्ञता क्या है?",
        "आपातकालीन (Emergency) स्थिति में क्या करें?"
      ]
    : [
        "How is wait time calculated?",
        "How to check-in for a family member?",
        "What is Dr. Sharma's specialty?",
        "What to do in an emergency?"
      ];

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  // AI Response Logic based on keywords & clinic state
  const generateAiResponse = (userQuery) => {
    const q = userQuery.toLowerCase().trim();

    if (q.includes('wait') || q.includes('time') || q.includes('समय') || q.includes('प्रतीक्षा')) {
      const waitingCount = patients.filter(p => p.status === 'Waiting').length;
      return isHindi
        ? `वर्तमान में कुल ${waitingCount} मरीज प्रतीक्षा सूची में हैं। हमारा AI मॉडल प्रति मरीज औसतन 10-12 मिनट का समय मानकर अनुमानित प्रतीक्षा समय की गणना करता है।`
        : `Currently, there are ${waitingCount} patient(s) waiting in queue. Estimated wait times are dynamically calculated assuming ~10-12 minutes per consultation.`;
    }

    if (q.includes('family') || q.includes('member') || q.includes('परिवार') || q.includes('सदस्य')) {
      return isHindi
        ? 'आप अपने पेशेंट डैशबोर्ड पर "Check-in Form" में मरीज का नाम और मोबाइल नंबर बदलकर अपने परिवार के सदस्य का टोकन दर्ज कर सकते हैं।'
        : 'You can check-in for a family member by opening the Check-in form on your Patient Dashboard and changing the Name and Mobile fields.';
    }

    if (q.includes('sharma') || q.includes('शर्मा') || q.includes('doctor') || q.includes('डॉक्टर')) {
      return isHindi
        ? 'डॉ. शर्मा सामान्य चिकित्सा (General Medicine) के विशेषज्ञ हैं। डॉ. पटेल कार्डियोलॉजी (Cardiology) के विशेषज्ञ हैं।'
        : 'Dr. Sharma specializes in General Medicine & Pediatrics. Dr. Patel specializes in Cardiology and Preventive Heart Health.';
    }

    if (q.includes('emergency') || q.includes('urgent') || q.includes('आपातकाल')) {
      return isHindi
        ? '🚨 आपातकालीन सहायता के लिए कृपया हमारी 24x7 हेल्पलाइन 102 या +91-8447691601 पर कॉल करें या सीधे रिसेप्शन डेस्क को सूचित करें।'
        : '🚨 For medical emergencies, please call our 24x7 Emergency Helpline 102 / +91-8447691601 immediately or inform the clinic reception desk.';
    }

    if (q.includes('ticket') || q.includes('live') || q.includes('टोकन')) {
      return isHindi
        ? 'जैसे ही आपका चेक-इन स्वीकृत होता है, आप "Patient Live Ticket" पेज पर अपना लाइव टोकन नंबर और स्थान देख सकते हैं।'
        : 'Once your check-in is approved by clinic staff, your digital token becomes active on the "Patient Live Ticket" page.';
    }

    return isHindi
      ? 'धन्यवाद! आपकी क्वेरी हमारे सिस्टम में दर्ज कर ली गई है। आप विस्तृत जानकारी के लिए साइडबार में "Contact Support" का भी उपयोग कर सकते हैं।'
      : 'Thank you! Your query has been received. You can also use "Contact Support" in the sidebar for direct help from our team.';
  };

  const handleSend = (textToSend) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMsg = { sender: 'user', text: query };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const botReply = generateAiResponse(query);
      setMessages(prev => [...prev, { sender: 'bot', text: botReply }]);
      setIsTyping(false);
    }, 700);
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: 'linear-gradient(135deg, #0ea5e9, #0284c7)',
          color: '#ffffff',
          border: 'none',
          boxShadow: '0 8px 24px rgba(14, 165, 233, 0.4)',
          cursor: 'pointer',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'transform 0.25s ease'
        }}
        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.08)'}
        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
        aria-label="Toggle AI Assistant"
        title="ClinicQueue AI Assistant"
      >
        {isOpen ? (
          <span style={{ fontSize: '1.5rem', fontWeight: '800' }}>✕</span>
        ) : (
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            <circle cx="12" cy="11" r="1" fill="currentColor" />
            <circle cx="8" cy="11" r="1" fill="currentColor" />
            <circle cx="16" cy="11" r="1" fill="currentColor" />
          </svg>
        )}
      </button>

      {/* Chatbot Window Drawer */}
      {isOpen && (
        <div 
          ref={chatbotRef}
          style={{
            position: 'fixed',
            bottom: '90px',
            right: '24px',
            width: '360px',
            maxHeight: '520px',
            height: '80vh',
            background: '#ffffff',
            borderRadius: '20px',
            border: '1.5px solid var(--border-color)',
            boxShadow: '0 16px 40px rgba(15, 23, 42, 0.15)',
            zIndex: 9999,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            animation: 'fadeInUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
          }}
        >
          {/* Header */}
          <div style={{
            background: 'linear-gradient(135deg, #0f172a, #1e293b)',
            color: '#ffffff',
            padding: '1rem 1.25rem',
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem'
          }}>
            <div style={{
              width: '36px', height: '36px', borderRadius: '50%',
              background: 'linear-gradient(135deg, #0ea5e9, #0284c7)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.1rem'
            }}>
              🤖
            </div>
            <div>
              <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '800' }}>ClinicQueue AI</h4>
              <span style={{ fontSize: '0.72rem', color: '#0ea5e9', fontWeight: '600' }}>● Online Health & Queue Assistant</span>
            </div>
          </div>

          {/* Messages Area */}
          <div style={{
            flex: 1,
            padding: '1rem',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
            background: '#f8fafc'
          }}>
            {messages.map((m, i) => (
              <div
                key={i}
                style={{
                  alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '82%',
                  padding: '0.75rem 1rem',
                  borderRadius: m.sender === 'user' ? '16px 16px 2px 16px' : '16px 16px 16px 2px',
                  background: m.sender === 'user' ? 'linear-gradient(135deg, #0ea5e9, #0284c7)' : '#ffffff',
                  color: m.sender === 'user' ? '#ffffff' : 'var(--text-primary)',
                  border: m.sender === 'user' ? 'none' : '1px solid var(--border-color)',
                  fontSize: '0.88rem',
                  lineHeight: '1.5',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.03)'
                }}
              >
                {m.text}
              </div>
            ))}

            {isTyping && (
              <div style={{
                alignSelf: 'flex-start',
                padding: '0.6rem 1rem',
                borderRadius: '16px',
                background: '#ffffff',
                border: '1px solid var(--border-color)',
                fontSize: '0.8rem',
                color: 'var(--text-secondary)'
              }}>
                Typing response...
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Prompts */}
          <div style={{ padding: '0.5rem 0.75rem', background: '#ffffff', borderTop: '1px solid #f1f5f9', display: 'flex', gap: '0.4rem', overflowX: 'auto' }}>
            {quickPrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(p)}
                style={{
                  whiteSpace: 'nowrap',
                  padding: '0.3rem 0.6rem',
                  fontSize: '0.72rem',
                  borderRadius: '12px',
                  background: 'rgba(14, 165, 233, 0.08)',
                  color: 'var(--primary-dark)',
                  border: '1px solid rgba(14, 165, 233, 0.2)',
                  cursor: 'pointer',
                  fontWeight: '600'
                }}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(); }}
            style={{
              display: 'flex',
              padding: '0.75rem',
              background: '#ffffff',
              borderTop: '1px solid var(--border-color)',
              gap: '0.5rem'
            }}
          >
            <input
              type="text"
              placeholder={isHindi ? 'सवाल पूछें...' : 'Ask a query...'}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              style={{
                flex: 1,
                padding: '0.6rem 0.85rem',
                border: '1.5px solid var(--border-color)',
                borderRadius: '12px',
                fontSize: '0.88rem',
                outline: 'none'
              }}
            />
            <button
              type="submit"
              style={{
                padding: '0 0.85rem',
                background: 'var(--primary-dark)',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                fontWeight: '700',
                fontSize: '0.88rem',
                cursor: 'pointer'
              }}
            >
              ➔
            </button>
          </form>
        </div>
      )}
    </>
  );
}
