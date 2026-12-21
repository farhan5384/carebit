import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext";
import "../styles/SlidingPanel.css";

export default function SlidingLoginRegister({
  isOpen,
  onClose,
  onLoginSuccess,
  userType: initialUserType, // from props (optional)
}) {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [userType, setUserType] = useState(initialUserType || ""); // "patient", "doctor", "admin"
  const [showLogin, setShowLogin] = useState(true);
  const emailInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setUserType(initialUserType || ""); // reset user type when opened
      setShowLogin(true); // default to login view
    }
  }, [isOpen, initialUserType]);

  useEffect(() => {
    if (isOpen && showLogin && emailInputRef.current) {
      emailInputRef.current.focus();
    }
  }, [isOpen, showLogin]);

  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [registerData, setRegisterData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    passwordReg: "",
    phone: "",
    age: "",
    gender: "",
    bloodGroup: "",
    address: "",
  });

  const toggleForm = () => setShowLogin(!showLogin);

  const handleLoginChange = (e) => {
    setLoginData({ ...loginData, [e.target.name]: e.target.value });
  };

  const handleRegisterChange = (e) => {
    setRegisterData({ ...registerData, [e.target.name]: e.target.value });
  };

  // const handleLoginSubmit = async (e) => {
  //   e.preventDefault();

  //   if (userType === "patient") {
  //     const result = await login(loginData.email, loginData.password);
  //     if (result.success) {
  //       alert("Login successful! ID: " + result.patient_id);
  //       navigate(`/dashboard/${result.patient_id}`);
  //       onClose();
  //       onLoginSuccess();
  //     } else {
  //       alert("Login failed: " + result.message);
  //     }
  //   } else {
  //     // Doctor/Admin login placeholder
  //     try {
  //       const response = await fetch(
  //         `http://localhost:5000/api/${userType}s/login`,
  //         {
  //           method: "POST",
  //           headers: { "Content-Type": "application/json" },
  //           body: JSON.stringify(loginData),
  //         }
  //       );

  //       const result = await response.json();
  //       if (result.success) {
  //         alert(`${userType} login successful!`);
  //         localStorage.setItem("token", result.token);
  //         localStorage.setItem("doctor_id", result.doctor_id); // optional if needed later
  //         navigate(`/${userType}-dashboard/${result.doctor_id}`);
  //         onClose();
  //         onLoginSuccess();
  //       } else {
  //         alert(`${userType} login failed: ${result.message}`);
  //       }
  //     } catch (error) {
  //       alert(`${userType} login error`);
  //     }
  //   }
  // };

  const handleLoginSubmit = async (e) => {
  e.preventDefault();

  if (userType === "patient") {
    const result = await login(loginData.email, loginData.password);
    if (result.success) {
      alert("Login successful! ID: " + result.patient_id);
      navigate(`/dashboard/${result.patient_id}`);
      onClose();
      onLoginSuccess();
    } else {
      alert("Login failed: " + result.message);
    }
  } else {
    // Doctor or Admin login
    try {
      const response = await fetch(
        `http://localhost:5000/api/${userType}s/login`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(loginData),
        }
      );

      const result = await response.json();
      if (result.success) {
        alert(`${userType} login successful!`);
        localStorage.setItem("token", result.token);

        if (userType === "doctor") {
          localStorage.setItem("doctor_id", result.doctor_id);
          navigate(`/doctor-dashboard/${result.doctor_id}`);
        } else if (userType === "admin") {
          localStorage.setItem("admin_id", result.admin_id);
          navigate(`/admin-dashboard/${result.admin_id}`);
        }

        onClose();
        onLoginSuccess();
      } else {
        alert(`${userType} login failed: ${result.message}`);
      }
    } catch (error) {
      alert(`${userType} login error`);
    }
  }
};


  const handleRegisterSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        "http://localhost:5000/api/patients/register",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            first_name: registerData.firstName,
            last_name: registerData.lastName,
            email: registerData.email,
            password: registerData.passwordReg,
            phone: registerData.phone,
            age: registerData.age,
            gender: registerData.gender,
            blood_group: registerData.bloodGroup,
            address: registerData.address,
          }),
        }
      );

      const result = await response.json();

      if (result.success) {
        alert("Registration successful!");
        setShowLogin(true);
      } else {
        alert("Registration failed: " + result.message);
      }
    } catch (err) {
      alert("Server error during registration.");
    }
  };

  if (!userType) {
    return (
      <div className={`sliding-panel ${isOpen ? "open" : ""}`}>
        <button className="close-btn" onClick={onClose}>
          &times;
        </button>
        <h2>Select Login Type</h2>
        <button onClick={() => setUserType("patient")} className="role-btn">
          Patient
        </button>
        <button onClick={() => setUserType("doctor")} className="role-btn">
          Doctor
        </button>
        <button onClick={() => setUserType("admin")} className="role-btn">
          Admin
        </button>
      </div>
    );
  }

  return (
    <div className={`sliding-panel ${isOpen ? "open" : ""}`}>
      <button className="close-btn" onClick={onClose}>
        &times;
      </button>
      <h2>
        {showLogin ? `${userType.toUpperCase()} Login` : `Register as Patient`}
      </h2>

      {showLogin ? (
        <form onSubmit={handleLoginSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              ref={emailInputRef}
              type="email"
              name="email"
              value={loginData.email}
              onChange={handleLoginChange}
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="password"
              value={loginData.password}
              onChange={handleLoginChange}
            />
          </div>
          <button type="submit" className="submit-btn">
            Login
          </button>
          <p className="toggle-link" onClick={toggleForm}>
            {userType === "patient" && `Don’t have an account? Register now`}
          </p>
        </form>
      ) : (
        <>
          <form onSubmit={handleRegisterSubmit}>
            <div className="form-group">
              <label>First Name</label>
              <input
                type="text"
                name="firstName"
                value={registerData.firstName}
                onChange={handleRegisterChange}
              />
            </div>
            <div className="form-group">
              <label>Last Name</label>
              <input
                type="text"
                name="lastName"
                value={registerData.lastName}
                onChange={handleRegisterChange}
              />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={registerData.email}
                onChange={handleRegisterChange}
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="passwordReg"
                value={registerData.passwordReg}
                onChange={handleRegisterChange}
              />
            </div>
            <div className="form-group">
              <label>Phone</label>
              <input
                type="text"
                name="phone"
                value={registerData.phone}
                onChange={handleRegisterChange}
              />
            </div>
            <div className="form-group">
              <label>Age</label>
              <input
                type="number"
                name="age"
                value={registerData.age}
                onChange={handleRegisterChange}
              />
            </div>
            <div className="form-group">
              <label>Gender</label>
              <select
                name="gender"
                value={registerData.gender}
                onChange={handleRegisterChange}
              >
                <option value="">Select</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <div className="form-group">
              <label>Blood Group</label>
              <select
                name="bloodGroup"
                value={registerData.bloodGroup}
                onChange={handleRegisterChange}
              >
                <option value="">Select</option>
                <option value="A+">A+</option>
                <option value="B+">B+</option>
                <option value="O+">O+</option>
              </select>
            </div>
            <div className="form-group">
              <label>Address</label>
              <textarea
                name="address"
                value={registerData.address}
                onChange={handleRegisterChange}
              />
            </div>
            <button type="submit" className="submit-btn">
              Register
            </button>
          </form>
          <p className="toggle-link" onClick={toggleForm}>
            Already have an account? Login
          </p>
        </>
      )}

      <button className="back-btn" onClick={() => setUserType("")}>
        ⬅ Back
      </button>
    </div>
  );
}
