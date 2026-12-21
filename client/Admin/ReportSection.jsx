import React, { useState, useEffect } from "react";
import "../src/styles/ReportSection.css";
import ReportGenerationModal from "./ReportGenerationModal";

const ReportSection = ({ adminId }) => {
  const [testTypes, setTestTypes] = useState([]);
  const [selectedTest, setSelectedTest] = useState(null);
  const [pendingReports, setPendingReports] = useState([]);
  const [loading, setLoading] = useState(false);

  const [selectedBooking, setSelectedBooking] = useState(null); // Add this
  const [showModal, setShowModal] = useState(false); // Add this

  useEffect(() => {
    const fetchTestTypes = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        const response = await fetch(
          `http://localhost:5000/api/reports/test-types`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const data = await response.json();
        console.log("API Response:", data);
        if (data.success && Array.isArray(data.data)) {
          setTestTypes(data.data);
        } else {
          console.error("Invalid test types data:", data);
        }
      } catch (error) {
        console.error("টেস্ট টাইপ লোড করতে সমস্যা:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTestTypes();
  }, [adminId]);

  const handleGenerateReport = (booking) => {
    setSelectedBooking(booking);
    setShowModal(true);
  };

  const handleSubmitReport = async (reportData) => {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:5000/api/reports/submit/${reportData.bookingId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            findings: reportData.findings,
            recommendations: reportData.recommendations,
            summary: reportData.summary,
          }),
        }
      );

      const data = await response.json();
      if (!data.success) {
        throw new Error(data.message || "রিপোর্ট সাবমিট ব্যর্থ");
      }

      // Refresh the pending reports list
      if (selectedTest) {
        loadPendingReports(selectedTest.test_id);
      }
    } catch (error) {
      console.error("রিপোর্ট সাবমিট করতে সমস্যা:", error);
      throw error; // Re-throw to handle in the modal
    }
  };

  const loadPendingReports = async (testId) => {
    console.log("Fetching pending reports for testId:", testId);
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `http://localhost:5000/api/reports/pending/${testId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await response.json();
      setPendingReports(data.data);
    } catch (error) {
      console.error("পেন্ডিং রিপোর্ট লোড করতে সমস্যা:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="report-section">
      <h2>রিপোর্ট জেনারেশন সিস্টেম</h2>

      {/* টেস্ট টাইপ সিলেকশন */}
      <div className="test-types-section">
        <h3>টেস্ট টাইপ সিলেক্ট করুন</h3>
        {loading ? (
          <p>লোড হচ্ছে...</p>
        ) : (
          <div className="test-types-grid">
            {testTypes.map((test) => (
              <div
                key={test.test_id}
                className={`test-card ${
                  selectedTest?.test_id === test.test_id ? "active" : ""
                }`}
                onClick={() => {
                  if (test.test_id) {
                    setSelectedTest(test);
                    loadPendingReports(test.test_id);
                  } else {
                    console.error("Invalid test_id for test:", test);
                  }
                }}
              >
                <h4>{test.name}</h4>
                <p>{test.test_type}</p>{" "}
                {/* department পরিবর্তে test_type দেখাচ্ছে */}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* পেন্ডিং রিপোর্ট লিস্ট */}
      {selectedTest && (
        <div className="pending-reports-section">
          <h3>{selectedTest.name} - পেন্ডিং রিপোর্টস</h3>
          {pendingReports.length === 0 ? (
            <p>কোন পেন্ডিং রিপোর্ট নেই</p>
          ) : (
            <table className="reports-table">
              <thead>
                <tr>
                  <th>বুকিং আইডি</th>
                  <th>পেশেন্ট</th>
                  <th>তারিখ</th>
                  <th>অ্যাকশন</th>
                </tr>
              </thead>
              <tbody>
                {pendingReports.map((report) => (
                  <tr key={report.booking_id}>
                    <td>{report.booking_id}</td>
                    <td>{report.patient_name}</td>
                    <td>
                      {new Date(report.booking_time).toLocaleDateString()}
                    </td>
                    <td>
                      <button
                        className="generate-btn"
                        onClick={() => handleGenerateReport(report)}
                      >
                        রিপোর্ট তৈরি করুন
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Add the modal at the bottom of your component */}
      {showModal && selectedBooking && selectedTest && (
        <ReportGenerationModal
          booking={selectedBooking}
          test={selectedTest}
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmitReport}
        />
      )}
    </div>
  );
};

export default ReportSection;
