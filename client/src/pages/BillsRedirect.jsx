// src/pages/BillsRedirect.jsx
import { useParams, Navigate } from "react-router-dom";

export default function BillsRedirect() {
  const { id } = useParams();
  return <Navigate to={`/dashboard/${id}/unpaidBills`} replace />;
}
