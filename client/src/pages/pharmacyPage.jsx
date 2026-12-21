import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import SlidingLoginRegister from "../components/SlidingLoginRegister";
import "../styles/MedicineViewDetails.css";
import { useAuth } from "../components/AuthContext";
import { useParams,Navigate } from "react-router-dom";

function BuyQuantityModal({ medicine, onConfirm, onCancel }) {
  const [quantity, setQuantity] = useState(1);

  const handleChange = (e) => {
    const val = Math.max(
      1,
      Math.min(Number(e.target.value), medicine.medicine_count)
    );
    setQuantity(val);
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: "400px" }}>
        <h4>Buy {medicine.name}</h4>
        <p>Price per unit: {medicine.price}</p>
        <p>
          <strong>Available Stock:</strong> {medicine.medicine_count}
        </p>
        <label>
          Quantity:{" "}
          <input
            type="number"
            min="1"
            max={medicine.medicine_count}
            value={quantity}
            onChange={handleChange}
            style={{ width: "60px" }}
          />
        </label>
        <p>Total Price: {quantity * medicine.price}</p>
        <div style={{ marginTop: "15px" }}>
          <button
            onClick={() => onConfirm(quantity)}
            disabled={quantity > medicine.medicine_count}
            style={{ marginRight: "10px" }}
          >
            Confirm
          </button>
          <button onClick={onCancel}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function PharmacyPage() {
  const [medicines, setMedicines] = useState([]);
  const { user, isAuthenticated } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMed, setSelectedMed] = useState(null); // For View Details modal
  const patientId = user?.id;
  const { id } = useParams();
 
  if (id && isAuthenticated && user?.id !== parseInt(id)) {
    // Redirect to unauthorized if not logged in or URL id doesn't match logged-in user id
    return <Navigate to="/" replace />;
  }


  // NEW: State for Buy Quantity Modal
  const [buyMedicine, setBuyMedicine] = useState(null);

  // Sliding login states
  const [pendingBuyId, setPendingBuyId] = useState(null);
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    fetch("http://localhost:5000/api/pharmacy")
      .then((res) => res.json())
      .then((data) => {
        const normalized = data.map((med) => ({
          name: med.NAME,
          medicine_id: med.MEDICINE_ID,
          availability: med.AVAILABILITY,
          generic_name: med.GENERIC_NAME,
          type_of: med.TYPE_OF,
          bill_type: med.BILL_TYPE,
          price: med.PRICE,
          company: med.COMPANY,
          expiry_date: med.EXPIRY_DATE,
          description: med.DESCRIPTION,
          medicine_count: med.MEDICINE_COUNT, // ← add this line
        }));
        setMedicines(normalized);
      })
      .catch((err) => console.error("Failed to fetch medicines:", err));
  }, []);

  const handleView = (id) => {
    const selected = medicines.find((m) => m.medicine_id === id);
    setSelectedMed(selected);
  };


  const handleBuy = (id) => {
  if (!isAuthenticated || !user?.token) {
    setPendingBuyId(id);
    setIsLoginOpen(true);
    return;
  }

  const med = medicines.find((m) => m.medicine_id === id);
  setBuyMedicine(med);
};

  const onLoginSuccess = () => {
    setIsLoginOpen(false);
    if (pendingBuyId) {
      const med = medicines.find((m) => m.medicine_id === pendingBuyId);
      setBuyMedicine(med);
      setPendingBuyId(null);
    }
  };

  const proceedToBuy = async (medicineId, quantity) => {
    if (!patientId) {
      alert("User not logged in!");
      return;
    }

    try {
     

      const res = await fetch("http://localhost:5000/api/pharmacy/buy", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`, // <-- token diye auth korchi
        },
        body: JSON.stringify({ medicineId, quantity, patientId }),
      });

      const data = await res.json();

      if (res.ok) {
        alert("Purchase successful! Bill updated.");

        // Stock update kora lagbe frontend e, tai fetch kore abar setMedicines update korbo:
        setMedicines((prevMeds) =>
          prevMeds.map((med) =>
            med.medicine_id === medicineId
              ? { ...med, medicine_count: med.medicine_count - quantity }
              : med
          )
        );
      } else {
        alert("Error: " + data.message);
      }
    } catch (err) {
      console.error("Buy error:", err);
      alert("Something went wrong.");
    }

    setBuyMedicine(null);
  };

  const handleBuyConfirm = (quantity) => {
    if (buyMedicine) {
      proceedToBuy(buyMedicine.medicine_id, quantity);
    }
  };

  const handleBuyCancel = () => {
    setBuyMedicine(null);
  };

  const handleClose = () => {
    setSelectedMed(null);
  };

  const closeLoginPanel = () => {
    setIsLoginOpen(false);
  };

  const filtered = medicines.filter((med) =>
    med.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="pharmacy-root" style={{ padding: "20px" }}>
      <button onClick={() => navigate(-1)} className="go_back-button">
        ← Go Back
      </button>

      <h2 className="mb-4 fw-bold">Pharmacy Medicine List</h2>

      <input
        type="text"
        placeholder="Search medicine by name..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{
          padding: "8px",
          width: "300px",
          marginBottom: "20px",
          border: "1px solid #ccc",
          borderRadius: "5px",
        }}
      />

      {filtered.length === 0 ? (
        <p>No medicines found.</p>
      ) : (
        <div
          className="row-custom"
          style={{ display: "flex", flexWrap: "wrap", gap: "20px" }}
        >
          {filtered.map((med, index) => (
            <div
              key={index}
              className="col-custom"
              style={{ flex: "1 1 30%", minWidth: "250px" }}
            >
              <div
                className="medicine-card shadow-sm rounded"
                style={{
                  border: "1px solid #ccc",
                  borderRadius: "8px",
                  padding: "15px",
                  background: "#f9f9f9",
                }}
              >
                <h5 style={{ marginBottom: "10px" }}>{med.name}</h5>
                <p>Generic Name: {med.generic_name}</p>
                <p>Type: {med.type_of}</p>
                <p>Price: {med.price}</p>
                <p>
                  Availability:{" "}
                  <span
                    style={{
                      color: med.medicine_count > 0 ? "green" : "red",
                    }}
                  >
                    {med.medicine_count > 0 ? "Available" : "Not Available"}
                  </span>
                </p>
                <div style={{ marginTop: "10px" }}>
                  <button
                    onClick={() => handleView(med.medicine_id)}
                    style={{ marginRight: "10px" }}
                  >
                    View Details
                  </button>
                  <button onClick={() => handleBuy(med.medicine_id)}>
                    Buy
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* View Details Modal */}
      {selectedMed && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h4>{selectedMed.name}</h4>
            <p>
              <strong>Company:</strong> {selectedMed.company}
            </p>
            <p>
              <strong>Expiry Date:</strong> {selectedMed.expiry_date}
            </p>
            <p>
              <strong>Description:</strong> {selectedMed.description}
            </p>
            <button onClick={handleClose} className="modal-close-button">
              Close
            </button>
          </div>
        </div>
      )}

      {/* Buy Quantity Modal */}
      {buyMedicine && (
        <BuyQuantityModal
          medicine={buyMedicine}
          onConfirm={handleBuyConfirm}
          onCancel={handleBuyCancel}
        />
      )}

      {/* Sliding Login/Register panel */}
      <SlidingLoginRegister
        isOpen={isLoginOpen}
        onClose={closeLoginPanel}
        onLoginSuccess={onLoginSuccess}
      />
    </div>
  );
}
