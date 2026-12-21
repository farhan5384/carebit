

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // Add this import
import SlidingLoginRegister from '../components/SlidingLoginRegister';
import { useAuth } from "../components/AuthContext";
import '../styles/home.css';

export default function Home() {
  const [isPanelOpen, setIsPanelOpen] = useState(false);
  const { logout, isAuthenticated } = useAuth();
  const navigate = useNavigate(); // Initialize navigate

  const togglePanel = () => setIsPanelOpen(prev => !prev);
  const closePanel = () => setIsPanelOpen(false);
  const handleDiagnosisClick = () => navigate('/test'); // New handler

  useEffect(() => {
    if (isAuthenticated) {
      logout(); 
    }
  }, []);

  return (
    <div className="home-container">
      <div className="hero-section">
        <div className="hero-content">
          <h1>Welcome to Our Healthcare System</h1>
          <p className="hero-subtitle">Quality care when you need it most</p>
          
          <div className="action-buttons">
            {/* Book Appointment Card */}
            <div className="service-card" onClick={togglePanel}>
              <div className="card-icon">
                <i className="fas fa-calendar-check"></i>
              </div>
              <h3>Book Appointment</h3>
              <p>Schedule with our specialists</p>
            </div>

            {/* Diagnosis Card - Now with separate handler */}
            <div className="service-card" onClick={handleDiagnosisClick}>
              <div className="card-icon">
                <i className="fas fa-stethoscope"></i>
              </div>
              <h3>Quick Diagnosis</h3>
              <p>Get preliminary health assessment</p>
            </div>
          </div>
        </div>
       </div>

      <SlidingLoginRegister
        isOpen={isPanelOpen}
        onClose={closePanel}
        onLoginSuccess={() => console.log("Login success")}
      />
    </div>
  );
}