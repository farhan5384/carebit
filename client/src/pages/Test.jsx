import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/DiagnosticTests.css";
import { useAuth } from "../components/AuthContext";
import SlidingLoginRegister from "../components/SlidingLoginRegister";
import BookTestHistoryModal from "../pages/BookTestHistoryModal"; // <-- Import here
function DiagnosticTestsPage() {
  const [tests, setTests] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [expandedTestId, setExpandedTestId] = useState(null);
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [pendingTestId, setPendingTestId] = useState(null);
  const [showBookings, setShowBookings] = useState(false); // <-- modal trigger
  // 🔄 Fetch diagnostic tests from backend
  useEffect(() => {
    const fetchTests = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/diagnostics/all"
        );
        const result = await response.json();

        if (result.success) {
          const formatted = result.data.map((test) => ({
            id: test.TEST_ID,
            name: test.NAME,
            type: test.TEST_TYPE,
            department: test.DEPARTMENT,
            price: test.COST,
            available: test.AVAILABILITY === "Y",
            fasting: test.REQUIRED_FASTING === "Y",
            normalRange: test.NORMAL_RANGE,
            description: test.DESCRIPTION,
          }));
          setTests(formatted);
        } else {
          console.error("❌ Failed to load tests from backend.");
        }
      } catch (err) {
        console.error("❌ Error fetching diagnostic tests:", err);
      }
    };

    fetchTests();
  }, []);
  const onLoginSuccess = () => {
    setIsLoginOpen(false);
    if (pendingTestId) {
      // You can navigate or just alert the user for now
      alert(`Ready to book test with ID: ${pendingTestId}`);
      setPendingTestId(null);
    }
  };

  // 🔍 Search filter
  const filteredTests = tests.filter((test) =>
    test.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="diagnostic-tests-page">
      <div className="diagnostic-tests-container">
        <div className="header-section">
          <button
            onClick={() => navigate(-1)}
            className="back-button styled-button"
          >
            ← Back
          </button>

          <h1 className="page-title">Diagnostic Tests</h1>

          {isAuthenticated ? (
            <button
              className="booked-status-button styled-button"
              onClick={() => setShowBookings(true)}
            >
              🧾 Booked Tests
            </button>
          ) : (
            <div style={{ width: "120px" }}></div>
          )}
        </div>

        <div className="search-container">
          <div className="search-input-container">
            <input
              type="text"
              placeholder="Search tests by name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            <i className="fas fa-search search-icon"></i>
          </div>
        </div>

        <div className="tests-grid">
          {filteredTests.map((test) => (
            <div key={test.id} className="test-card">
              <div className="test-header">
                <h3>{test.name}</h3>
                <span
                  className={`availability ${
                    test.available ? "available" : "unavailable"
                  }`}
                >
                  {test.available ? "AVAILABLE" : "UNAVAILABLE"}
                </span>
              </div>

              <div className="test-meta">
                <span className="test-type">{test.type}</span>
                <span className="test-department">{test.department}</span>
              </div>

              <div className="test-price">₹{test.price.toFixed(2)}</div>

              {test.fasting && (
                <div className="fasting-notice">Fasting Required</div>
              )}

              <div className="test-actions">
                <button
                  className="details-button"
                  onClick={() =>
                    setExpandedTestId(
                      expandedTestId === test.id ? null : test.id
                    )
                  }
                >
                  {expandedTestId === test.id ? "Hide Details" : "View Details"}
                </button>
           
                <button
                  className="book-button"
                  onClick={async () => {
                    if (!isAuthenticated || !user?.token) {
                      setPendingTestId(test.id);
                      setIsLoginOpen(true);
                    } else {
                      try {
                        const response = await fetch(
                          "http://localhost:5000/api/diagnostics/book",
                          {
                            method: "POST",
                            headers: {
                              "Content-Type": "application/json",
                              Authorization: `Bearer ${user.token}`,
                            },
                            body: JSON.stringify({ test_id: test.id }),
                          }
                        );

                        const data = await response.json();

                        if (response.ok) {
                          alert(`Booking successful for test: ${test.name}`);
                        } else {
                          alert(
                            `Booking failed: ${data.message || "Unknown error"}`
                          );
                        }
                      } catch (error) {
                        alert(
                          "Error while booking test, please try again later."
                        );
                        console.error("Booking error:", error);
                      }
                    }
                  }}
                >
                  Book Test
                </button>
              </div>

              {expandedTestId === test.id && (
                <div className="test-details">
                  <p>
                    <strong>Normal Range:</strong> {test.normalRange || "N/A"}
                  </p>
                  <p>
                    <strong>Description:</strong>{" "}
                    {test.description || "No description available."}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <SlidingLoginRegister
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onLoginSuccess={onLoginSuccess}
      />
      <BookTestHistoryModal
        isOpen={showBookings}
        onClose={() => setShowBookings(false)}
        patientId={user?.id}
        token={user?.token}
      />
    </div>
  );
}

export default DiagnosticTestsPage;
