
import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./AuthContext";

export default function ProtectedRoute() {
  const { isAuthenticated, user, logout } = useAuth();

  // If not logged in, redirect to login page
  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Optional: check token expiry here by decoding JWT or timestamp logic
  // If token expired:
  // logout();
  // return <Navigate to="/" replace />;

  // If logged in, render the child routes
  return <Outlet />;
}
