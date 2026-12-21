import React, { useEffect, useState } from "react";
import { adminApi } from "./adminApi";
import "../src/styles/AdminSections.css";

export default function BillingSection() {
  const [items, setItems] = useState([]);
  const [totals, setTotals] = useState({ paid: 0, unpaid: 0 });
  const [status, setStatus] = useState("UNPAID");
  const [message, setMessage] = useState("");

  const load = async () => {
    try {
      const json = await adminApi(`/bill-items?status=${status}`);
      setItems(json.data);
      setTotals(json.totals);
    } catch (err) {
      setMessage(err.message);
    }
  };

  useEffect(() => {
    load();
  }, [status]);

  const markPaid = async (item) => {
    if (!window.confirm(`Record ${item.amount} from ${item.patient_name} as paid?`)) return;
    try {
      await adminApi(`/bill-items/${item.item_id}/pay`, { method: "PUT" });
      load();
    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <div className="manage-section">
      <h2>Billing</h2>
      <p>Collected: <strong>{totals.paid}</strong> &nbsp; Outstanding: <strong>{totals.unpaid}</strong></p>
      <select className="manage-search" value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="UNPAID">Unpaid</option>
        <option value="PAID">Paid</option>
        <option value="">All</option>
      </select>
      {message && <p className="manage-message">{message}</p>}
      <table className="manage-table">
        <thead>
          <tr><th>Bill</th><th>Date</th><th>Patient</th><th>Service</th><th>Amount</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          {items.map((i) => (
            <tr key={i.item_id}>
              <td>{i.bill_id}</td><td>{i.bill_date}</td><td>{i.patient_name}</td>
              <td>{i.service_type}</td><td>{i.amount}</td><td>{i.status}</td>
              <td>{i.status === "UNPAID" && <button onClick={() => markPaid(i)}>Mark paid</button>}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {items.length === 0 && <p>No bill items.</p>}
    </div>
  );
}
