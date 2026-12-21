import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  // const [user, setUser] = useState(null);
  const [user, setUser] = useState(() => {
    // On first load, try to get user info + token from localStorage
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const login = async (email, password) => {
    try {
      const res = await fetch("http://localhost:5000/api/patients/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (data.success) {
        const userData = {
          id: data.patient_id,
          email,
          token: data.token, // store token from backend
        };
        setUser(userData);
        localStorage.setItem("user", JSON.stringify(userData)); // save to localStorage
        localStorage.setItem("token", data.token);
        console.log("Saved token:", localStorage.getItem("token"));

        return { success: true, patient_id: data.patient_id };
      } else {
        return { success: false, message: data.message };
      }
    } catch (err) {
      return { success: false, message: "Server error" };
    }
  };

  // const logout = () => setUser(null);
  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token"); // 🛡️ remove token too
  };

  // Optionally, you can add a useEffect here to handle token expiry, refresh, etc.

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated: !!user, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
