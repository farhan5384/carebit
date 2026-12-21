// components/BookTestHistoryModal.jsx
import React, { useEffect, useState } from "react";
import "../styles/BookTestHistoryModal.css";
export default function BookTestHistoryModal({ isOpen, onClose, patientId, token }) {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) return;

    const fetchBookings = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/patients/${patientId}/bookings`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await res.json();
        if (data.success) {
          setBookings(data.data);
        } else {
          alert("Failed to load test bookings");
        }
      } catch (err) {
        console.error("❌ Error fetching test bookings:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchBookings();
  }, [isOpen, patientId, token]);

  if (!isOpen) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>🧾 Your Test Booking History</h2>
        <button className="close-button" onClick={onClose}>
          ❌ Close
        </button>

        {loading ? (
          <p>Loading...</p>
        ) : bookings.length === 0 ? (
          <p>No test bookings found.</p>
        ) : (
          bookings.map((booking) => (
            <div key={booking.BOOKING_ID} className="booking-item">
              <p>
                <strong>Test:</strong> {booking.TEST_NAME} <br />
                <strong>Status:</strong> {booking.STATUS} <br />
                <strong>Time:</strong> {new Date(booking.BOOKING_TIME).toLocaleString()} <br />
                {booking.REPORT_PATH && (
                  <a href={booking.REPORT_PATH} target="_blank" rel="noopener noreferrer">
                    📄 View Report
                  </a>
                )}
              </p>
              <hr />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
