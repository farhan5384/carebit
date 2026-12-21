import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

const authHeader = () => ({ Authorization: `Bearer ${localStorage.getItem("token")}` });

export default function DoctorAppointments() {
  const { doctorId } = useParams();
  const [selectedDate, setSelectedDate] = useState("");
  const [dateOptions, setDateOptions] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [maxPatientsPerDay, setMaxPatientsPerDay] = useState(4);
  const [selectedProblem, setSelectedProblem] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      alert("Not logged in");
      window.location.href = "/";
      return;
    }

    try {
      const decoded = JSON.parse(atob(token.split(".")[1]));
      const loggedInDoctorId = decoded.doctor_id?.toString();

      if (doctorId !== loggedInDoctorId) {
        alert("Unauthorized access. Redirecting...");
        window.location.href = `/doctor-dashboard/${loggedInDoctorId}`;
        return;
      }
    } catch (err) {
      console.error("Invalid token");
      window.location.href = "/";
    }
  }, [doctorId]);

  useEffect(() => {
    const today = new Date();
    const next7 = [];

    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(today.getDate() + i);
      next7.push(date.toLocaleDateString("en-CA")); // local YYYY-MM-DD
    }
    setDateOptions(next7);
    setSelectedDate(next7[0]);
  }, []);

  useEffect(() => {
    const fetchSchedule = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/doctor/${doctorId}/schedule`
        );
        const data = await res.json();
        if (data.success && data.data.length > 0) {
          setMaxPatientsPerDay(data.data[0].max_patients_per_day);
        }
      } catch (err) {
        console.error("Error fetching schedule:", err);
      }
    };

    fetchSchedule();
  }, [doctorId]);

  useEffect(() => {
    if (!selectedDate) return;

    const fetchAppointments = async () => {
      try {
        const res = await fetch(
          `http://localhost:5000/api/doctors/appointments/${doctorId}/pending?appointmentDate=${selectedDate}`,
          { headers: authHeader() }
        );
        const data = await res.json();
        if (data.success) {
          setAppointments(data.data);
        } else {
          setAppointments([]);
        }
      } catch (err) {
        console.error("Error fetching appointments:", err);
        setAppointments([]);
      }
    };

    fetchAppointments();
  }, [selectedDate, doctorId]);


const handleApprove = async (appointmentId) => { // Removed unused serialNumber parameter
  try {
    console.log("Approving appointment:", { appointmentId, doctorId });

    const response = await fetch(
      `http://localhost:5000/api/appointments/review/approve`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeader(),
        },
        body: JSON.stringify({
          appointment_id: appointmentId  
        }),
      }
    );

    const data = await response.json();
    console.log("API Response:", data);

    if (!response.ok) {
      throw new Error(data.message || "Failed to approve appointment");
    }

    if (data.success) {
      alert(`✅ Appointment approved! Expected time: ${data.expected_time || data.details?.expectedTime}`);
      
      // Refresh appointments
      const refreshResponse = await fetch(
        `http://localhost:5000/api/doctors/appointments/${doctorId}/pending?appointmentDate=${selectedDate}`,
        { headers: authHeader() }
      );
      const refreshedData = await refreshResponse.json();
      
      if (!refreshResponse.ok) {
        throw new Error("Failed to refresh appointments");
      }
      
      setAppointments(refreshedData.data || []);
    } else {
      alert(`⚠️ ${data.message || "Approval failed"}`);
    }
  } catch (error) {
    console.error("Appointment approval error:", error);
    alert(`❌ Error: ${error.message || "Could not approve appointment"}`);
  }
};
  const handleApproveTop = async () => {
    const top = appointments.slice(0, maxPatientsPerDay);
    if (!window.confirm(`Approve ${top.length} appointment(s) for ${selectedDate}?`)) return;
    let approved = 0;
    for (const a of top) {
      const res = await fetch("http://localhost:5000/api/appointments/review/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeader() },
        body: JSON.stringify({ appointment_id: a.APPOINTMENT_ID }),
      });
      if (res.ok) approved += 1;
    }
    alert(`Approved ${approved} of ${top.length} appointment(s).`);
    const res = await fetch(
      `http://localhost:5000/api/doctors/appointments/${doctorId}/pending?appointmentDate=${selectedDate}`,
      { headers: authHeader() }
    );
    const data = await res.json();
    setAppointments(data.data || []);
  };

  return (
    <div className="doctor-appointments-container">
      <div className="appointments-header">
        <h2>📅 Appointment Requests - Dr. {doctorId}</h2>

        <div className="date-selector">
          <label htmlFor="dateSelect">Select Date:</label>
          <select
            id="dateSelect"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          >
            {dateOptions.map((date, idx) => (
              <option key={idx} value={date}>
                {date}
              </option>
            ))}
          </select>
        </div>
      </div>

      {appointments.length === 0 ? (
        <div className="no-appointments">
          <p>No pending appointments for {selectedDate}</p>
        </div>
      ) : (
        <div className="appointments-table-container">
          <table className="appointments-table">
            <thead>
              <tr>
                <th>Serial</th>
                <th>Patient Name</th>
                <th>Age</th>
                <th>Gender</th>
                <th>Problem</th>
                <th>Requested At</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {appointments.map((a, i) => (
                <tr key={i}>
                  <td>{i + 1}</td>
                  <td>{a.PATIENT_NAME}</td>
                  <td>{a.AGE}</td>
                  <td>{a.GENDER}</td>
                  <td
                    className="problem-cell clickable"
                    onClick={() => setSelectedProblem(a.PROBLEM_DESCRIPTION)}
                  >
                    {a.PROBLEM_DESCRIPTION.length > 50
                      ? `${a.PROBLEM_DESCRIPTION.substring(0, 50)}...`
                      : a.PROBLEM_DESCRIPTION}
                  </td>
                  <td>{new Date(a.CREATED_AT).toLocaleString()}</td>
                  <td>
                    {/* <button className="approve-btn">Approve</button> */}
                    <button
                      className="approve-btn"
                      onClick={() => handleApprove(a.APPOINTMENT_ID, i + 1)}
                    >
                      Approve
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <button className="approve-all-btn" onClick={handleApproveTop}>
            Approve Top {maxPatientsPerDay} Patients
          </button>
        </div>
      )}

      {/* Problem Description Modal */}
      {selectedProblem && (
        <div className="problem-modal">
          <div className="modal-content">
            <h3>Full Problem Description</h3>
            <div className="problem-text">{selectedProblem}</div>
            <button
              className="close-btn"
              onClick={() => setSelectedProblem(null)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// CSS Styles
const styles = `
.doctor-appointments-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 30px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  color: #333;
}

.appointments-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e0e0e0;
}

.appointments-header h2 {
  color: #2c3e50;
  margin: 0;
  font-size: 24px;
}

.date-selector {
  display: flex;
  align-items: center;
  gap: 10px;
}

.date-selector label {
  font-weight: 500;
  color: #555;
}

.date-selector select {
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid #ddd;
  background-color: #fff;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.3s;
}

.date-selector select:hover {
  border-color: #3498db;
}

.no-appointments {
  text-align: center;
  padding: 40px;
  background-color: #f8f9fa;
  border-radius: 8px;
  color: #7f8c8d;
  font-size: 16px;
}

.appointments-table-container {
  margin-top: 20px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  border-radius: 8px;
  overflow: hidden;
}

.appointments-table {
  width: 100%;
  border-collapse: collapse;
  background-color: #fff;
}

.appointments-table thead {
  background-color: #3498db;
  color: white;
}

.appointments-table th {
  background-color: #3498db;
  color: white;
  padding: 15px;
  text-align: left;
  font-weight: 500;
}

.appointments-table td {
  padding: 12px 15px;
  border-bottom: 1px solid #eee;
}

.appointments-table tr:last-child td {
  border-bottom: none;
}

.appointments-table tr:hover {
  background-color: #f5f9fc;
}

.problem-cell {
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.problem-cell.clickable {
  cursor: pointer;
  color: #3498db;
  text-decoration: underline dotted;
}

.problem-cell.clickable:hover {
  color: #2980b9;
}

.approve-btn {
  padding: 6px 12px;
  background-color: #2ecc71;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.approve-btn:hover {
  background-color: #27ae60;
  transform: translateY(-1px);
}

.approve-all-btn {
  display: block;
  margin: 25px auto 0;
  padding: 10px 20px;
  background-color: #3498db;
  color: white;
  border: none;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s;
}

.approve-all-btn:hover {
  background-color: #2980b9;
  box-shadow: 0 2px 8px rgba(41, 128, 185, 0.3);
}

/* Problem Modal Styles */
.problem-modal {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: white;
  padding: 25px;
  border-radius: 8px;
  width: 80%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 4px 20px rgba(0,0,0,0.15);
}

.modal-content h3 {
  margin-top: 0;
  color: #2c3e50;
  border-bottom: 1px solid #eee;
  padding-bottom: 10px;
}

.problem-text {
  white-space: pre-wrap;
  line-height: 1.6;
  margin: 15px 0;
}

.close-btn {
  padding: 8px 16px;
  background: #e74c3c;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.close-btn:hover {
  background: #c0392b;
}

@media (max-width: 768px) {
  .appointments-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 15px;
  }
  
  .appointments-table {
    display: block;
    overflow-x: auto;
  }
  
  .modal-content {
    width: 90%;
    padding: 15px;
  }
}
`;

// Add styles to the document
const styleSheet = document.createElement("style");
styleSheet.type = "text/css";
styleSheet.innerText = styles;
document.head.appendChild(styleSheet);
