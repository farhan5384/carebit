// src/components/admin/DiagnosticSection.jsx
import React, { useEffect, useState } from "react";
import "../src/styles/DiagnosticSectionAdmin.css"; // Import the CSS file

const DiagnosticSection = ({ adminId }) => {
  const [pendingBookings, setPendingBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchPendingBookings = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `http://localhost:5000/api/admins/diagnostics/${adminId}/pending`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const json = await res.json();
      if (json.success) {
        setPendingBookings(json.data);
      } else {
        setError(json.message || "Failed to fetch bookings");
      }
    } catch (err) {
      console.error("Error fetching pending bookings:", err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const approveBooking = async (bookingId) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch(
        `http://localhost:5000/api/admins/diagnostics/${adminId}/approve/${bookingId}`,
        {
          method: "PUT",
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
        }
      );

      const json = await res.json();
      if (json.success) {
        alert("Booking approved successfully");
        await fetchPendingBookings();
      } else {
        alert(`Approval failed: ${json.message}`);
      }
    } catch (err) {
      console.error("Error approving booking:", err);
      alert("Failed to approve booking. Please try again.");
    }
  };

  const rejectBooking = async (bookingId) => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch(
        `http://localhost:5000/api/admins/diagnostics/${adminId}/reject/${bookingId}`,
        {
          method: "PUT",
          headers: { 
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
        }
      );

      const json = await res.json();
      if (json.success) {
        alert("Booking rejected successfully");
        await fetchPendingBookings();
      } else {
        alert(`Rejection failed: ${json.message}`);
      }
    } catch (err) {
      console.error("Error rejecting booking:", err);
      alert("Failed to reject booking. Please try again.");
    }
  };

  useEffect(() => {
    fetchPendingBookings();
  }, [adminId]);

  const formatDate = (dateString) => {
    const options = { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit', 
      minute: '2-digit' 
    };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="diagnostic-section">
      <div className="section-header">
        <h2>Pending Diagnostic Bookings</h2>
        <button 
          onClick={fetchPendingBookings}
          className="refresh-btn"
          disabled={isLoading}
        >
          {isLoading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="error-message">
          Error: {error}
        </div>
      )}

      {isLoading && !error && (
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Loading bookings...</p>
        </div>
      )}

      {!isLoading && !error && pendingBookings.length === 0 && (
        <div className="no-bookings">
          <p>No pending diagnostic bookings found.</p>
        </div>
      )}

      <div className="bookings-grid">
        {pendingBookings.map((booking) => (
          <div key={booking.BOOKING_ID} className="booking-card">
            <div className="booking-info">
              <h3>{booking.TEST_NAME}</h3>
              <p><strong>Booking ID:</strong> {booking.BOOKING_ID}</p>
              <p><strong>Patient:</strong> {booking.PATIENT_NAME}</p>
              <p><strong>Requested:</strong> {formatDate(booking.BOOKING_TIME)}</p>
              <p className={`status ${booking.STATUS.toLowerCase()}`}>
                <strong>Status:</strong> {booking.STATUS}
              </p>
            </div>
            
            <div className="booking-actions">
              <button 
                onClick={() => approveBooking(booking.BOOKING_ID)}
                className="approve-btn"
              >
                Approve
              </button>
              <button 
                onClick={() => rejectBooking(booking.BOOKING_ID)}
                className="reject-btn"
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DiagnosticSection;