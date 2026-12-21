// import React, { useState } from "react";
// import { useParams } from "react-router-dom";
// import { useAuth } from "../components/AuthContext";
// import { useLocation } from "react-router-dom";
// import SlidingLoginRegister from "../components/SlidingLoginRegister";
// import "../styles/Appointment.css"
// import { FaArrowLeft } from "react-icons/fa";
// import { useNavigate } from "react-router-dom";

// const BookAppointment = () => {
// //  const { id: doctorId } = useParams(); // doctor id from URL param
// const navigate = useNavigate();

// const location = useLocation();
// const { doctorId } = location.state || {};
//   const { user, isAuthenticated } = useAuth();

//   const [problemDescription, setProblemDescription] = useState("");
//   const [bookingStatus, setBookingStatus] = useState(null);
//   const [showLogin, setShowLogin] = useState(false);
//   const [loading, setLoading] = useState(false);

//   const bookAppointment = async () => {
//     if (!problemDescription.trim()) {
//       setBookingStatus("Please enter your problem description.");
//       return;
//     }

//     setLoading(true);
//     try {
//       console.log({
//         patient_id: user.id,
//         doctor_id: parseInt(doctorId),
//         problem_description: problemDescription,
//       });

//       const response = await fetch(
//         "http://localhost:5000/api/appointments/book",
//         {
//           method: "POST",
//           headers: {
//             "Content-Type": "application/json",
//             Authorization: `Bearer ${user.token}`,
//           },
//           body: JSON.stringify({
//             patient_id: user.id,
//             doctor_id: parseInt(doctorId),
//             problem_description: problemDescription,
            
//           }),
//         }
//       );

//       const data = await response.json();

//       if (response.ok && data.success) {
//         setBookingStatus("Appointment request submitted successfully!");
//         setProblemDescription("");
//       } else {
//         setBookingStatus(data.message || "Failed to book appointment.");
//       }
//     } catch (error) {
//       console.error("Booking error:", error);
//       setBookingStatus("Error occurred. Please try again later.");
//     }
//     setLoading(false);
//   };

//   const handleBookClick = () => {
//     if (!isAuthenticated) {
//       setShowLogin(true);
//       return;
//     }
//     bookAppointment();
//   };

//   const handleLoginSuccess = () => {
//     setShowLogin(false);
//     // After login success, try booking automatically
//     bookAppointment();
//   };



//    return (
//     <div className="appointment-container">
//       <button 
//         onClick={() => navigate(-1)} 
//         className="appointment-back-button"
//       >
//         <FaArrowLeft /> Back
//       </button>
      
//       <h2 className="appointment-header">Book Appointment</h2>

//       <textarea
//         className="appointment-textarea"
//         rows={5}
//         placeholder="Describe your problem here..."
//         value={problemDescription}
//         onChange={(e) => setProblemDescription(e.target.value)}
//       />

//       <button
//         onClick={handleBookClick}
//         disabled={loading}
//         className="appointment-button"
//       >
//         {loading ? "Booking..." : "Book Appointment"}
//       </button>

//       {bookingStatus && (
//         <p className={`appointment-status ${
//           bookingStatus.includes("successfully") ? "success" : "error"
//         }`}>
//           {bookingStatus}
//         </p>
//       )}

//       {showLogin && (
//         <div className="mt-6">
//           <SlidingLoginRegister
//             onClose={() => setShowLogin(false)}
//             onLoginSuccess={handleLoginSuccess}
//           />
//         </div>
//       )}
//     </div>
//   );



// };

// export default BookAppointment;

import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../components/AuthContext";
import SlidingLoginRegister from "../components/SlidingLoginRegister";
import "../styles/Appointment.css";
import { FaArrowLeft } from "react-icons/fa";

const BookAppointment = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { doctorId, date } = location.state || {};  // date এখানে পাচ্ছো

  const { user, isAuthenticated } = useAuth();

  const [problemDescription, setProblemDescription] = useState("");
  const [bookingStatus, setBookingStatus] = useState(null);
  const [showLogin, setShowLogin] = useState(false);
  const [loading, setLoading] = useState(false);

  const bookAppointment = async () => {
    if (!problemDescription.trim()) {
      setBookingStatus("Please enter your problem description.");
      return;
    }

    setLoading(true);
    try {
      // date কে ISO string এ convert করে পাঠানো ভালো (Oracle DATE/DATE-TIME এ convert করার জন্য)
      const appointmentDate = date ? new Date(date).toLocaleDateString("en-CA") : null; // YYYY-MM-DD format

      console.log({
        patient_id: user.id,
        doctor_id: parseInt(doctorId),
        problem_description: problemDescription,
        appointment_date: appointmentDate,
      });

      const response = await fetch(
        "http://localhost:5000/api/appointments/book",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify({
            patient_id: user.id,
            doctor_id: parseInt(doctorId),
            problem_description: problemDescription,
            appointment_date: appointmentDate,  // backend-এ পাঠানো হচ্ছে
          }),
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        setBookingStatus("Appointment request submitted successfully!");
        setProblemDescription("");
      } else {
        setBookingStatus(data.message || "Failed to book appointment.");
      }
    } catch (error) {
      console.error("Booking error:", error);
      setBookingStatus("Error occurred. Please try again later.");
    }
    setLoading(false);
  };

  const handleBookClick = () => {
    if (!isAuthenticated) {
      setShowLogin(true);
      return;
    }
    bookAppointment();
  };

  const handleLoginSuccess = () => {
    setShowLogin(false);
    // After login success, try booking automatically
    bookAppointment();
  };

  return (
    <div className="appointment-container">
      <button onClick={() => navigate(-1)} className="appointment-back-button">
        <FaArrowLeft /> Back
      </button>

      <h2 className="appointment-header">Book Appointment</h2>

      <p>
        Booking for date:{" "}
        <strong>{date ? new Date(date).toLocaleDateString() : "N/A"}</strong>
      </p>

      <textarea
        className="appointment-textarea"
        rows={5}
        placeholder="Describe your problem here..."
        value={problemDescription}
        onChange={(e) => setProblemDescription(e.target.value)}
      />

      <button
        onClick={handleBookClick}
        disabled={loading}
        className="appointment-button"
      >
        {loading ? "Booking..." : "Book Appointment"}
      </button>

      {bookingStatus && (
        <p
          className={`appointment-status ${
            bookingStatus.includes("successfully") ? "success" : "error"
          }`}
        >
          {bookingStatus}
        </p>
      )}

      {showLogin && (
        <div className="mt-6">
          <SlidingLoginRegister
            onClose={() => setShowLogin(false)}
            onLoginSuccess={handleLoginSuccess}
          />
        </div>
      )}
    </div>
  );
};

export default BookAppointment;
