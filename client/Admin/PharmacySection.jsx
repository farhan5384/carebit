import React, { useEffect, useState } from "react";
import { adminApi } from "./adminApi";
import "../src/styles/AdminSections.css";

const EMPTY = {
  name: "", generic_name: "", type_of: "", company: "", medicine_count: "",
  price: "", availability: "Y", expiry_date: "", description: "",
};

const FIELDS = [
  ["name", "Name", "text"],
  ["generic_name", "Generic name", "text"],
  ["type_of", "Type (Tablet, Syrup...)", "text"],
  ["company", "Company", "text"],
  ["medicine_count", "Stock", "number"],
  ["price", "Price", "number"],
  ["expiry_date", "Expiry date", "date"],
  ["description", "Description", "text"],
];

export default function PharmacySection() {
  const [medicines, setMedicines] = useState([]);
  const [sales, setSales] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  const load = async () => {
    try {
      const [meds, recent] = await Promise.all([adminApi("/medicines"), adminApi("/sales")]);
      setMedicines(meds.data);
      setSales(recent.data);
    } catch (err) {
      setMessage(err.message);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const reset = () => {
    setForm(EMPTY);
    setEditingId(null);
  };

  const save = async (e) => {
    e.preventDefault();
    try {
      await adminApi(editingId ? `/medicines/${editingId}` : "/medicines", {
        method: editingId ? "PUT" : "POST",
        body: form,
      });
      setMessage(editingId ? "Medicine updated." : "Medicine added.");
      reset();
      load();
    } catch (err) {
      setMessage(err.message);
    }
  };

  const edit = (m) => {
    setEditingId(m.medicine_id);
    setForm(Object.fromEntries(Object.keys(EMPTY).map((k) => [k, m[k] ?? ""])));
    setMessage("");
  };

  const shown = medicines.filter((m) => m.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="manage-section">
      <h2>{editingId ? "Edit Medicine" : "Add Medicine"}</h2>
      <form className="manage-form" onSubmit={save}>
        {FIELDS.map(([key, label, type]) => (
          <label key={key}>
            {label}
            <input
              type={type}
              min={type === "number" ? 0 : undefined}
              step={key === "price" ? "0.01" : undefined}
              required={["name", "medicine_count", "price"].includes(key)}
              value={form[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          </label>
        ))}
        <label>
          Availability
          <select value={form.availability} onChange={(e) => setForm({ ...form, availability: e.target.value })}>
            <option value="Y">Available</option>
            <option value="N">Not available</option>
          </select>
        </label>
        <div className="manage-actions">
          <button type="submit">{editingId ? "Save changes" : "Add medicine"}</button>
          {editingId && <button type="button" className="secondary" onClick={reset}>Cancel</button>}
        </div>
      </form>
      {message && <p className="manage-message">{message}</p>}

      <h2>Inventory</h2>
      <input className="manage-search" placeholder="Search by name" value={search} onChange={(e) => setSearch(e.target.value)} />
      <table className="manage-table">
        <thead>
          <tr><th>Name</th><th>Generic</th><th>Type</th><th>Stock</th><th>Price</th><th>Status</th><th>Expiry</th><th></th></tr>
        </thead>
        <tbody>
          {shown.map((m) => (
            <tr key={m.medicine_id}>
              <td>{m.name}</td>
              <td>{m.generic_name}</td>
              <td>{m.type_of}</td>
              <td>{m.medicine_count}</td>
              <td>{m.price}</td>
              <td>{m.availability === "Y" ? "Available" : "Not available"}</td>
              <td>{m.expiry_date}</td>
              <td><button onClick={() => edit(m)}>Edit</button></td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Recent Sales</h2>
      <table className="manage-table">
        <thead>
          <tr><th>Date</th><th>Patient</th><th>Medicine</th><th>Qty</th><th>Total</th></tr>
        </thead>
        <tbody>
          {sales.map((s) => (
            <tr key={s.sale_id}>
              <td>{s.sale_date}</td><td>{s.patient_name}</td><td>{s.medicine_name}</td>
              <td>{s.quantity}</td><td>{s.total_price}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
