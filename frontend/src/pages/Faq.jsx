import React, { useState } from 'react';
import PatientSidebar from '../components/PatientSidebar';

export default function Faq() {
  const [activeIndex, setActiveIndex] = useState(null);

  const faqs = [
    {
      question: "How does the live queue ticket system work?",
      answer: "When your check-in request is approved by the clinic staff, an automated digital token number is generated for you. You can monitor your live position and estimated wait time in real-time under the 'Patient Live Ticket' page."
    },
    {
      question: "Can I check-in on behalf of a family member?",
      answer: "Yes! When filling out the visit check-in form on your Patient Dashboard, simply change the 'Patient Name' and 'Mobile Number' fields to your family member's details."
    },
    {
      question: "What happens if I miss my turn in the queue?",
      answer: "If you miss your token call, the clinic staff can hold or reschedule your ticket. Please notify the reception desk or contact support via the Contact Form."
    },
    {
      question: "How is the estimated wait time calculated?",
      answer: "Estimated wait time is calculated dynamically based on average doctor consultation duration per patient and the total number of waiting tokens ahead of you."
    },
    {
      question: "Where can I view the live TV queue display?",
      answer: "You can view the real-time clinic display anytime by clicking on the 'Public Display' option in your sidebar or top navigation menu."
    }
  ];

  const toggleFaq = (index) => {
    setActiveIndex(activeIndex === index ? null : index);
  };

  return (
    <div className="patient-layout-full">
      <PatientSidebar />
      <div className="patient-main-content-full">
        <div className="page-container" style={{ margin: 0, width: '100%', maxWidth: '850px' }}>
          
          <div className="dashboard-header" style={{ marginBottom: '2rem' }}>
            <div>
              <h1 className="dashboard-title">❓ Frequently Asked Questions (FAQs)</h1>
              <p className="checkin-subtitle">Find answers to common questions about clinic appointments and live queue tickets.</p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {faqs.map((faq, index) => {
              const isOpen = activeIndex === index;
              return (
                <div
                  key={index}
                  style={{
                    background: '#ffffff',
                    borderRadius: '16px',
                    border: '1.5px solid var(--border-color)',
                    overflow: 'hidden',
                    transition: 'all 0.25s ease',
                    boxShadow: isOpen ? '0 4px 20px rgba(14, 165, 233, 0.08)' : '0 2px 6px rgba(0,0,0,0.02)'
                  }}
                >
                  <button
                    onClick={() => toggleFaq(index)}
                    style={{
                      width: '100%',
                      padding: '1.25rem 1.5rem',
                      background: 'transparent',
                      border: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      textAlign: 'left',
                      cursor: 'pointer',
                      fontSize: '1.05rem',
                      fontWeight: '700',
                      color: 'var(--text-primary)',
                      gap: '1rem'
                    }}
                  >
                    <span>{faq.question}</span>
                    <span style={{
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.3s ease',
                      fontSize: '1.2rem',
                      color: 'var(--primary-dark)'
                    }}>
                      ▼
                    </span>
                  </button>
                  {isOpen && (
                    <div style={{
                      padding: '0 1.5rem 1.25rem 1.5rem',
                      color: 'var(--text-secondary)',
                      lineHeight: '1.6',
                      fontSize: '0.95rem',
                      borderTop: '1px solid #f1f5f9',
                      paddingTop: '1rem'
                    }}>
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>
      </div>
    </div>
  );
}
