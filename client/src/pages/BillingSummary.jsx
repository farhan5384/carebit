import React, { useState, useEffect } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import "../styles/BillingSummary.css";

// BillSection component
function BillSection({
  section,
  items,
  expanded,
  toggleSection,
  onPayNow,
  isPaidSection = false,
}) {
  const sectionTotal = items.reduce((sum, i) => sum + i.amount, 0);

  const renderDetails = (item) => {
    switch (section) {
      case "admission":
        return (
          <>
            <div>Type: {item.type}</div>
            <div>Bed No: {item.bedNo}</div>
            <div>Days: {item.days}</div>
          </>
        );
      case "appointment":
        return (
          <>
            <div>Doctor: {item.doctor}</div>
            <div>Date: {item.date}</div>
            <div>Status: {item.status}</div>
          </>
        );
      case "test":
        return (
          <>
            <div>Test Name: {item.name}</div>
            <div>Date: {item.date}</div>
          </>
        );
      case "pharmacy":
        return (
          <>
            <div>
              <strong>Medicine:</strong> {item.name || item.medicineName}
            </div>
            <div>
              <strong>Quantity:</strong> {item.quantity}
            </div>
            <div>
              <strong>Unit Price:</strong> ${item.unitPrice}
            </div>
            <div>
              <strong>Amount:</strong> ${item.amount}
            </div>
            <div>
              <strong>Date:</strong> {item.date}
            </div>
            <div>
              <strong>Description:</strong> {item.description}
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className={isPaidSection ? "paid-section" : "section"}>
      <div
        className={isPaidSection ? "paid-section-header" : "section-header"}
        onClick={() => toggleSection(section)}
        style={{
          cursor: "pointer",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <strong
          className="section-title"
          style={{ textTransform: "capitalize" }}
        >
          {section}
        </strong>
        <button className="section-toggle-button">
          {expanded === section ? "Hide Details" : "View Details"}
        </button>
      </div>

      {expanded === section && (
        <div className="section-content">
          {items.length === 0 ? (
            <div style={{ fontStyle: "italic", color: "#666" }}>
              No items to show.
            </div>
          ) : (
            items.map((item, idx) => (
              <div
                key={item.itemId || idx}
                className="bill-item"
                style={{
                  marginBottom: "1em",
                  borderBottom: "1px solid #ccc",
                  paddingBottom: "0.5em",
                }}
              >
                <div className="bill-item-details">{renderDetails(item)}</div>
                {!isPaidSection && (
                  <button
                    className="pay-button"
                    onClick={() => onPayNow && onPayNow(section, idx)}
                    style={{ marginTop: "0.5em" }}
                  >
                    Pay Now
                  </button>
                )}
              </div>
            ))
          )}

          <div
            className="section-total"
            style={{ fontWeight: "bold", marginTop: "1em" }}
          >
            Section Total: ${sectionTotal.toFixed(2)}
          </div>
        </div>
      )}
    </div>
  );
}

export default function BillingSummary() {
  const { id: patientId } = useParams();
  const [authorized, setAuthorized] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const [mode, setMode] = useState("unpaidBills"); 

  const [expandedSection, setExpandedSection] = useState("pharmacy");

  const [unpaidData, setUnpaidData] = useState({
    admission: [],
    appointment: [],
    test: [],
    pharmacy: [],
  });

  const [paidData, setPaidData] = useState({
    admission: [],
    appointment: [],
    test: [],
    pharmacy: [],
  });
  
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user?.id !== Number(patientId)) {
      alert("Unauthorized access. Redirecting to your own dashboard.");
      navigate(`/dashboard/${user?.id}/unpaidBills`);
    } else {
      setAuthorized(true);
    }
  }, [patientId, navigate]);


  useEffect(() => {
    const pathParts = location.pathname.split("/").filter(Boolean);
    if (pathParts.length >= 3) {
      const currentMode = pathParts[2]; 
      const section = pathParts[3] || null;

      if (currentMode === "unpaidBills" || currentMode === "paidBills") {
        setMode(currentMode);
        setExpandedSection(section);
      } else {
        setMode("unpaidBills");
        setExpandedSection(null);
      }
    }
  }, [location.pathname]);

  useEffect(() => {
    if (!patientId) return;

    async function fetchBills() {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = user?.token;
 

      console.log("Loaded token in fetch:", token);

      try {
        // Only fetch unpaid pharmacy bills (backend implemented)
        const pharmacyRes = await fetch(
          `http://localhost:5000/api/billing/unpaid-pharmacy/${patientId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const pharmacyJson = await pharmacyRes.json();
        const paidPharmacyRes = await fetch(
          `http://localhost:5000/api/billing/paid-pharmacy/${patientId}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const paidPharmacyJson = await paidPharmacyRes.json();

        setUnpaidData({
          admission: [], // no backend yet
          appointment: [], // no backend yet
          test: [], // no backend yet
          pharmacy: pharmacyJson.items || [],
        });

        // Paid bills backend route not ready, so initialize empty
        setPaidData({
          admission: [],
          appointment: [],
          test: [],
          pharmacy: paidPharmacyJson.data || [],
        });
      } catch (error) {
        console.error("Failed to fetch unpaid pharmacy bills", error);
        setUnpaidData({
          admission: [],
          appointment: [],
          test: [],
          pharmacy: [],
        });
        setPaidData({
          admission: [],
          appointment: [],
          test: [],
          pharmacy: [],
        });
      }
    }
  

    fetchBills();
  }, [patientId]);
  
  const calculateTotal = (data) =>
    Object.values(data).reduce(
      (sum, items) => sum + items.reduce((s, i) => s + i.amount, 0),
      0
    );

  const toggleSection = (section) => {
    if (expandedSection === section) {
      navigate(`/dashboard/${patientId}/${mode}`);
      setExpandedSection(null);
    } else {
      navigate(`/dashboard/${patientId}/${mode}/${section}`);
      setExpandedSection(section);
    }
  };

  const handlePayNow = async (section, idx) => {
    try {
      const item = unpaidData[section][idx];
      const user = JSON.parse(localStorage.getItem("user"));
      const token = user?.token;

      if (!item || !item.itemId) {
        alert("Invalid item selected");
        return;
      }

      const response = await fetch(
        "http://localhost:5000/api/billing/pay-item",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ itemId: item.itemId }),
        }
      );

      const result = await response.json();

      if (response.ok && result.success) {
        // Update unpaid data - remove paid item
        setUnpaidData((prev) => ({
          ...prev,
          [section]: prev[section].filter((_, i) => i !== idx),
        }));

        // Update paid data - add the item to start
        setPaidData((prev) => ({
          ...prev,
          [section]: [item, ...(prev[section] || [])],
        }));

        alert("Payment successful");
      } else {
        alert("Payment failed: " + (result.message || "Unknown error"));
      }
    } catch (error) {
      console.error("Error paying bill item:", error);
      alert("Error occurred while processing payment");
    }
  };
  const handlePayAll = async () => {
    try {
      // Flatten all unpaid items across all sections to one array
      const user = JSON.parse(localStorage.getItem("user"));
      const token = user?.token;

      const allUnpaidItems = Object.values(unpaidData).flat();

      if (allUnpaidItems.length === 0) {
        alert("No unpaid items to pay.");
        return;
      }

      // Extract all itemIds
      const itemIds = allUnpaidItems.map((item) => item.itemId);

      const response = await fetch(
        "http://localhost:5000/api/billing/pay-items",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ itemIds }),
        }
      );

      const result = await response.json();

      if (response.ok && result.success) {
        // Move all unpaid items to paidData
        setPaidData((prev) => {
          const newPaid = { ...prev };
          for (const section of Object.keys(unpaidData)) {
            newPaid[section] = [
              ...(newPaid[section] || []),
              ...unpaidData[section],
            ];
          }
          return newPaid;
        });

        // Clear unpaidData
        setUnpaidData({
          admission: [],
          appointment: [],
          test: [],
          pharmacy: [],
        });

        alert("All items paid successfully");
      } else {
        alert("Payment failed: " + (result.message || "Unknown error"));
      }
    } catch (error) {
      console.error("Error paying all bill items:", error);
      alert("Error occurred while processing payment");
    }
  };

  return (
    <div className="billing-summary-container">
    {!authorized ? (
        <div className="loading">Loading...</div>
      ) :(

      <div className="billing-summary-inner">
        <h2 className="title">Billing Summary of Patient ID: {patientId}</h2>

        {mode === "unpaidBills" ? (
          <>
            {Object.entries(unpaidData).map(([section, items]) => (
              <BillSection
                key={section}
                section={section}
                items={items}
                expanded={expandedSection}
                toggleSection={toggleSection}
                onPayNow={handlePayNow}
                isPaidSection={false}
              />
            ))}

            <div className="overall-total-container">
              <div className="overall-total">
                Total Bill: ${calculateTotal(unpaidData).toFixed(2)}
              </div>
              {/* <button className="pay-all-button">Pay All</button> */}
              <button className="pay-all-button" onClick={handlePayAll}>
                Pay All
              </button>
            </div>

            <div className="toggle-paid-history-button">
              <button
                onClick={() => navigate(`/dashboard/${patientId}/paidBills`)}
              >
                View Paid History
              </button>
            </div>
          </>
        ) : (
          <>
            {Object.entries(paidData).map(([section, items]) => (
              <BillSection
                key={section}
                section={section}
                items={items}
                expanded={expandedSection}
                toggleSection={toggleSection}
                isPaidSection={true}
              />
            ))}

            <div className="back-to-unpaid-button">
              <button
                onClick={() => navigate(`/dashboard/${patientId}/unpaidBills`)}
              >
                Back to Unpaid Bills
              </button>
            </div>
          </>
        )}
      </div>)}
    </div>
  );
}
