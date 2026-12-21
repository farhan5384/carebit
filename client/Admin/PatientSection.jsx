import React, { useEffect, useState } from "react";
import { adminApi } from "./adminApi";
import "../src/styles/AdminSections.css";

export default function PatientSection() {
  const [patients, setPatients] = useState([]);
  const [search, setSearch] = useState("");
  const [record, setRecord] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    adminApi(`/patients?q=${encodeURIComponent(search)}`)
      .then((json) => setPatients(json.data))
      .catch((err) => setMessage(err.message));
  }, [search]);

  const open = async (patient) => {
    try {
      const json = await adminApi(`/patients/${patient.patient_id}`);
      setRecord({ ...json, patient });
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div className="manage-section">
      <h2>Patient Records</h2>
      <input className="manage-search" placeholder="Search name, email or phone" value={search} onChange={(e) => setSearch(e.target.value)} />
      {message && <p className="manage-message">{message}</p>}

      {record && (
        <div className="manage-record">
          <h3>{record.patient.name}</h3>
          <p>Unpaid amount: <strong>{record.due}</strong></p>
          <h4>Appointments</h4>
          <ul>
            {record.appointments.map((a, i) => (
              <li key={i}>{a.appointment_date}: {a.doctor_name} ({a.status})</li>
            ))}
            {record.appointments.length === 0 && <li>None</li>}
          </ul>
          <h4>Diagnostic tests</h4>
          <ul>
            {record.tests.map((t, i) => (
              <li key={i}>{t.booking_date}: {t.test_name} ({t.status})</li>
            ))}
            {record.tests.length === 0 && <li>None</li>}
          </ul>
          <button className="secondary" onClick={() => setRecord(null)}>Close</button>
        </div>
      )}

      <table className="manage-table">
        <thead>
          <tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Age</th><th>Gender</th><th>Blood</th><th></th></tr>
        </thead>
        <tbody>
          {patients.map((p) => (
            <tr key={p.patient_id}>
              <td>{p.patient_id}</td><td>{p.name}</td><td>{p.email}</td><td>{p.phone}</td>
              <td>{p.age}</td><td>{p.gender}</td><td>{p.blood_group}</td>
              <td><button onClick={() => open(p)}>View</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      {patients.length === 0 && <p>No patients found.</p>}
    </div>
  );
}
