import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import "../styles/DoctorDashboard.css";
import { useLocation } from "react-router-dom";
import DoctorBlogs from "./DoctorBlogs";
export default function DoctorDashboard() {
  const { doctorId } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [expandedBlogId, setExpandedBlogId] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    const fetchDoctorData = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        alert("Not logged in");
        navigate("/"); // or redirect to login
        return;
      }
      try {
        const decoded = JSON.parse(atob(token.split(".")[1]));
        const loggedInDoctorId = decoded.doctor_id?.toString();

        if (doctorId !== loggedInDoctorId) {
          // someone is trying to view someone else's profile → redirect
          navigate(`/doctor-dashboard/${loggedInDoctorId}`);
          return;
        }

        const res = await fetch(
          `http://localhost:5000/api/doctors/${doctorId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const json = await res.json();
        if (json.success) {
          setDoctor(json.data);
        } else {
          console.error("Doctor not found");
        }
      } catch (error) {
        console.error("Error fetching doctor profile:", error);
      }
    };

    fetchDoctorData();
  }, [doctorId]);

  return (
    <div className="doctor-dashboard">
      {/* Navbar */}
      <div className="navbar">
        <h1 className="logo">Doctor Profile</h1>
        <div className="nav-links">
          {/* {["Appointment", "Account", "Reviews", "Blog"].map((item, i) => (
            <span key={i}>{item}</span>
          ))} */}

          {["Appointment", "Account", "Reviews", "Blog"].map((item, i) => (
            <span
              key={i}
              onClick={() => {
                if (item === "Appointment")
                  navigate(`/doctor-dashboard/${doctorId}/appointments`);
              }}
              style={{ cursor: "pointer", marginRight: "15px" }}
            >
              {item}
            </span>
          ))}
        </div>
      </div>

      {/* Main content */}
      <div className="dashboard-body">
        {/* Profile Card */}
        <div className="profile-card">
          <img
            src={
              doctor?.sex === "Female"
                ? "https://images.unsplash.com/photo-1607746882042-944635dfe10e?auto=format&fit=crop&w=400&q=80"
                : "https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=400&q=80"
            }
            alt="Doctor"
            className="profile-pic"
          />

          <h2 className="doctor-name">{doctor?.name}</h2>
          <p className="doctor-specialization">{doctor?.specialization}</p>

          <div className="info-field">
            <span className="label">Email:</span>
            <span className="value">{doctor?.email}</span>
          </div>
          <div className="info-field">
            <span className="label">Phone:</span>
            <span className="value">{doctor?.phone_no}</span>
          </div>
          <div className="info-field">
            <span className="label">Sex:</span>
            <span className="value">{doctor?.sex}</span>
          </div>
          <div className="info-field">
            <span className="label">Blood Group:</span>
            <span className="value">{doctor?.blood_group}</span>
          </div>
          <div className="info-field">
            <span className="label">Department:</span>
            <span className="value">{doctor?.dept_name}</span>
          </div>
          <div className="info-field">
            <span className="label">Consultation Fee:</span>
            <span className="value">{doctor?.consultation_rate} ৳</span>
          </div>
          <div className="info-field">
            <span className="label">Rating:</span>
            <span className="value">⭐ {doctor?.rating}</span>
          </div>

          <div className="degrees-section">
            <span className="label">Degrees:</span>
            <ul>
              {doctor?.degrees.map((deg, i) => (
                <li key={i} className="degree-item">
                  {deg}
                </li>
              ))}
            </ul>
          </div>

          <button className="edit-btn">Edit Profile</button>
        </div>

        <DoctorBlogs doctorId={doctorId} doctorName={doctor?.name} />
      </div>
    </div>
  );
}
