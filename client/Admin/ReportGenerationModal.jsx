// Create a new file ReportGenerationModal.js
import React, { useState } from 'react';
//import './ReportGenerationModal.css'; // You'll need to create this CSS file

const ReportGenerationModal = ({ booking, test, onClose, onSubmit }) => {
  const [findings, setFindings] = useState('');
  const [recommendations, setRecommendations] = useState('');
  const [summary, setSummary] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await onSubmit({
        bookingId: booking.booking_id,
        findings,
        recommendations,
        summary
      });
      onClose();
    } catch (error) {
      console.error('রিপোর্ট সাবমিট করতে সমস্যা:', error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>{test.name} - রিপোর্ট তৈরি করুন</h2>
        <div className="patient-info">
          <p><strong>পেশেন্ট:</strong> {booking.patient_name}</p>
          <p><strong>বুকিং আইডি:</strong> {booking.booking_id}</p>
          <p><strong>তারিখ:</strong> {new Date(booking.booking_time).toLocaleDateString()}</p>
        </div>

        <div className="form-group">
          <label htmlFor="findings">ফাইন্ডিংস:</label>
          <textarea
            id="findings"
            value={findings}
            onChange={(e) => setFindings(e.target.value)}
            rows={5}
          />
        </div>

        <div className="form-group">
          <label htmlFor="recommendations">সুপারিশসমূহ:</label>
          <textarea
            id="recommendations"
            value={recommendations}
            onChange={(e) => setRecommendations(e.target.value)}
            rows={5}
          />
        </div>

        <div className="form-group">
          <label htmlFor="summary">সারাংশ:</label>
          <textarea
            id="summary"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            rows={3}
          />
        </div>

        <div className="modal-actions">
          <button onClick={onClose} className="cancel-btn">বাতিল করুন</button>
          <button 
            onClick={handleSubmit} 
            className="submit-btn"
            disabled={submitting}
          >
            {submitting ? 'সাবমিট হচ্ছে...' : 'সাবমিট করুন'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportGenerationModal;