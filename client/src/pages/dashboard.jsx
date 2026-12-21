import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthContext";
import "../styles/newPatientDashboard.css"; // Updated CSS import

export default function Dashboard() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, logout, isAuthenticated } = useAuth();
  const [patientDetails, setPatientDetails] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/");
      return;
    }

    const fetchPatientDetails = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/patients/${id}`,
          {
            headers: {
              Authorization: `Bearer ${user.token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (response.status === 401) {
          alert("Session expired, please login again.");
          logout();
          navigate("/");
          return;
        }

        const result = await response.json();
        if (result.success) {
          setPatientDetails(result.data);
        } else {
          alert("Patient not found");
        }
      } catch (error) {
        alert("Failed to fetch patient details");
        console.error(error);
      }
    };

    fetchPatientDetails();
  }, [id, isAuthenticated, user, logout, navigate]);

  if (!patientDetails)
    return <div className="loading">Loading patient details...</div>;

  return (
    <div className="dashboard">
      {/* Sidebar Navigation */}
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">CB</div>
          <h2>CareBit</h2>
        </div>
        <ul className="nav-menu">
          <li className="nav-item">
            <a href="#" className="nav-link active">
              <i className="fas fa-home"></i>
              <span>Dashboard</span>
            </a>
          </li>
          <li className="nav-item">
            <a href="#" className="nav-link">
              <i className="fas fa-calendar-alt"></i>
              <span>Appointments</span>
            </a>
          </li>
          <li className="nav-item">
            <a href="#" className="nav-link">
              <i className="fas fa-file-medical"></i>
              <span>Medical Records</span>
            </a>
          </li>
        </ul>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <div className="header">
          <div className="user-profile">
            <div className="avatar">
              {patientDetails.FIRST_NAME.charAt(0)}
              {patientDetails.LAST_NAME.charAt(0)}
            </div>
            <div className="user-info">
              <h2>
                {patientDetails.FIRST_NAME} {patientDetails.LAST_NAME}
              </h2>
              <p>Patient ID: {id}</p>
            </div>
          </div>
          <button
            className="logout-button"
            onClick={() => {
              logout();
              navigate("/");
            }}
          >
            <i className="fas fa-sign-out-alt"></i> Logout
          </button>
        </div>

        <div className="dashboard-grid">
          {/* Profile Card */}
          <section className="profile-card">
            <div className="profile-header">
              <div className="profile-avatar">
                {patientDetails.FIRST_NAME.charAt(0)}
                {patientDetails.LAST_NAME.charAt(0)}
              </div>
              <div className="profile-info">
                <h3>
                  {patientDetails.FIRST_NAME} {patientDetails.LAST_NAME}
                </h3>
                <p>
                  {patientDetails.AGE} years, {patientDetails.GENDER}
                </p>
              </div>
            </div>
            <div className="profile-details">
              <div className="detail-item">
                <div className="detail-icon">
                  <i className="fas fa-envelope"></i>
                </div>
                <div className="detail-content">
                  <h4>Email</h4>
                  <p>{patientDetails.EMAIL}</p>
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-icon">
                  <i className="fas fa-phone"></i>
                </div>
                <div className="detail-content">
                  <h4>Phone</h4>
                  <p>{patientDetails.PHONE}</p>
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-icon">
                  <i className="fas fa-tint"></i>
                </div>
                <div className="detail-content">
                  <h4>Blood Group</h4>
                  <p>{patientDetails.BLOOD_GROUP}</p>
                </div>
              </div>
              <div className="detail-item">
                <div className="detail-icon">
                  <i className="fas fa-map-marker-alt"></i>
                </div>
                <div className="detail-content">
                  <h4>Address</h4>
                  <p>{patientDetails.ADDRESS}</p>
                </div>
              </div>
            </div>
          </section>

          {/* Quick Actions - Preserving all your existing functionality */}
          <section className="quick-actions">
            <h2 className="section-title">
              <i className="fas fa-bolt"></i>
              <span>Quick Actions</span>
            </h2>
            <div className="action-grid">
              <button
                className="action-card"
                onClick={() => navigate(`/dashboard/${id}/appointments`)}
              >
                <div className="action-icon">
                  <i className="fas fa-calendar-plus"></i>
                </div>
                <h3>Book Appointment</h3>
                <p>Schedule with your doctor</p>
              </button>
              <button className="action-card">
                <div className="action-icon">
                  <i className="fas fa-procedures"></i>
                </div>
                <h3>Admission</h3>
                <p>Hospital admission process</p>
              </button>
              <button className="action-card"
              onClick={()=>navigate(`/dashboard/${id}/test`)}>
                <div className="action-icon">
                  <i className="fas fa-diagnoses"></i>
                </div>
                <h3>Diagnoses</h3>
                <p>View medical diagnoses</p>
              </button>
              <button className="action-card">
                <div className="action-icon">
                  <i className="fas fa-history"></i>
                </div>
                <h3>Medical History</h3>
                <p>Complete health records</p>
              </button>
              <button
                className="action-card"
                onClick={() => navigate(`/dashboard/${id}/bills`)}
              >
                <div className="action-icon">
                  <i className="fas fa-file-invoice-dollar"></i>
                </div>
                <h3>Billing</h3>
                <p>Payments and invoices</p>
              </button>
              <button
                className="action-card"
                onClick={() => navigate(`/dashboard/${id}/pharmacy`)}
              >
                <div className="action-icon">
                  <i className="fas fa-pills"></i>
                </div>
                <h3>Pharmacy</h3>
                <p>Medication orders</p>
              </button>
              <button className="action-card">
                <div className="action-icon">
                  <i className="fas fa-star"></i>
                </div>
                <h3>Reviews</h3>
                <p>Rate your experience</p>
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
