// src/components/admin/AdminDashboard.jsx
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import DiagnosticSection from "./DiagnosticSection";
import ReportSection from "./ReportSection"
// import BillingSection from "./BillingSection";
// import PharmacySection from "./PharmacySection";
// import PatientSection from "./PatientSection";
// import AppointmentSection from "./AppointmentSection";
// Sections that are not built yet show a short notice instead of crashing.
const ComingSoon = () => <p>This section is not available yet.</p>;
import "../src/styles/AdminDashboard.css";

const AdminDashboard = () => {
  const { adminId } = useParams();
  const [admin, setAdmin] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [role, setRole] = useState("");
  const [activeSection, setActiveSection] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchAdminData = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Not logged in");
        navigate("/");
        return;
      }

      try {
        const decoded = JSON.parse(atob(token.split(".")[1]));
        const loggedInAdminId = decoded.admin_id?.toString();
        const userRole = decoded.role || "";
        const userPermissions = decoded.permissions || [];

        setRole(userRole);

        if (userRole === "SUPERADMIN") {
          setPermissions([
            "BILLING",
            "DIAGNOSTIC",
            "PHARMACY",
            "PATIENT_MANAGEMENT",
            "APPOINTMENT",
            "LAB_TECHNICIAN",
          ]);
        } else {
          setPermissions(userPermissions);
        }

        if (adminId !== loggedInAdminId) {
          navigate(`/admin-dashboard/${loggedInAdminId}`, { replace: true });
          return;
        }

        const res = await fetch(`http://localhost:5000/api/admins/${adminId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (json.success) {
          setAdmin(json.data);
        } else {
          alert("Admin data not found");
        }
      } catch (err) {
        console.error("Error fetching admin data:", err);
      }
    };

    fetchAdminData();
  }, [adminId, navigate]);

  const handleNavigation = (section) => {
    setActiveSection(activeSection === section ? null : section);
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case "Billing Management":
        return <ComingSoon />;
      case "Diagnostic Tests & Approvals":
        return <DiagnosticSection adminId={adminId} />;
      case "Pharmacy Orders & Inventory":
        return <ComingSoon />;
      case "Patient Records":
        return <ComingSoon />;
      case "Appointment Scheduling":
        return <ComingSoon />;
        case "Report creating":
        return <ReportSection adminId={adminId}/>;
      default:
        return null;
    }
  };

  return (
    <div className="admin-dashboard">
      <header className="admin-header">
        <h1>👋 Welcome, {admin?.name || "Admin"}</h1>
        <p className="admin-role">Role: {role}</p>
      </header>

      <div className="admin-content">
        <div className="admin-section-grid">
          {(role === "SUPERADMIN" || permissions.includes("BILLING")) && (
            <SectionCard
              icon="📋"
              title="Billing Management"
              active={activeSection === "Billing Management"}
              onClick={() => handleNavigation("Billing Management")}
            />
          )}

          {(role === "SUPERADMIN" || permissions.includes("DIAGNOSTIC")) && (
            <SectionCard
              icon="🧪"
              title="Diagnostic Tests & Approvals"
              active={activeSection === "Diagnostic Tests & Approvals"}
              onClick={() => handleNavigation("Diagnostic Tests & Approvals")}
            />
          )}

          {(role === "SUPERADMIN" || permissions.includes("PHARMACY")) && (
            <SectionCard
              icon="💊"
              title="Pharmacy Orders & Inventory"
              active={activeSection === "Pharmacy Orders & Inventory"}
              onClick={() => handleNavigation("Pharmacy Orders & Inventory")}
            />
          )}

          {(role === "SUPERADMIN" ||
            permissions.includes("PATIENT_MANAGEMENT")) && (
            <SectionCard
              icon="🧍"
              title="Patient Records"
              active={activeSection === "Patient Records"}
              onClick={() => handleNavigation("Patient Records")}
            />
          )}

          {(role === "SUPERADMIN" || permissions.includes("APPOINTMENT")) && (
            <SectionCard
              icon="📅"
              title="Appointment Scheduling"
              active={activeSection === "Appointment Scheduling"}
              onClick={() => handleNavigation("Appointment Scheduling")}
            />
          )}
             {(role === "SUPERADMIN" || permissions.includes("LAB_TECHNICIAN")) && (
            <SectionCard
              icon="📅"
              title="Report Generation"
              active={activeSection === "Report creating"}
              onClick={() => handleNavigation("Report creating")}
            />
          )}
        </div>

        <div className="admin-section-content">
          {renderActiveSection()}
        </div>
      </div>
    </div>
  );
};

// Reusable Section Card Component
const SectionCard = ({ icon, title, active, onClick }) => (
  <div
    className={`admin-card ${active ? "active" : ""}`}
    onClick={onClick}
  >
    <span className="card-icon">{icon}</span>
    <span className="card-title">{title}</span>
  </div>
);

export default AdminDashboard;
