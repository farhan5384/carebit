import React, { useEffect, useState } from "react";
import { adminApi } from "./adminApi";
import "../src/styles/AdminSections.css";

export default function AppointmentSection() {
  const [appointments, setAppointments] = useState([]);
  const [status, setStatus] = useState("PENDING");
  const [message, setMessage] = useState("");

  const load = async () => {
    try {
      const json = await adminApi(`/appointments?status=${status}`);
      setAppointments(json.data);
    } catch (err) {
      setMessage(err.message);
    }
  };

  useEffect(() => {
    load();
  }, [status]);

  const run = async (request, done) => {
    try {
      await request();
      setMessage(done);
    } catch (err) {
      setMessage(err.message);
    }
    load();
  };

  const approve = (a) =>
    run(
      () => adminApi("/appointments/approve", { method: "POST", body: { appointment_id: a.appointment_id } }),
      "Appointment approved and added to the patient's bill."
    );

  const reject = (a) => {
    if (!window.confirm(`Reject the request from ${a.patient_name}?`)) return;
    run(() => adminApi(`/appointments/${a.appointment_id}/reject`, { method: "PUT" }), "Appointment rejected.");
  };

  return (
    <div className="manage-section">
      <h2>Appointment Scheduling</h2>
      <select className="manage-search" value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="PENDING">Pending</option>
        <option value="APPROVED">Approved</option>
        <option value="REJECTED">Rejected</option>
        <option value="CANCELLED_BY_PATIENT">Cancelled by patient</option>
        <option value="">All</option>
      </select>
      {message && <p className="manage-message">{message}</p>}
      <table className="manage-table">
        <thead>
          <tr><th>Date</th><th>Patient</th><th>Doctor</th><th>Serial</th><th>Time</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          {appointments.map((a) => (
            <tr key={a.appointment_id}>
              <td>{a.appointment_date}</td><td>{a.patient_name}</td><td>{a.doctor_name}</td>
              <td>{a.serial_number}</td><td>{a.expected_time}</td><td>{a.status}</td>
              <td>
                {a.status === "PENDING" && (
                  <>
                    <button onClick={() => approve(a)}>Approve</button>{" "}
                    <button className="danger" onClick={() => reject(a)}>Reject</button>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {appointments.length === 0 && <p>No appointments.</p>}
    </div>
  );
}
