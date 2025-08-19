import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

const PrivateRoute = () => {
  const token = localStorage.getItem("token");

  const isTokenValid = () => {
    if (!token) return false;

    try {
      // First, try to decode as a proper JWT (3 parts separated by dots)
      if (token.split('.').length === 3) {
        const decoded = jwtDecode(token);
        return decoded.exp * 1000 > Date.now();
      }
      // Otherwise, assume it's our mock token (base64 encoded JSON)
      else {
        const decoded = JSON.parse(atob(token));
        return decoded.exp * 1000 > Date.now();
      }
    } catch (error) {
      console.error("Token validation error:", error);
      // If token is invalid, remove it
      localStorage.removeItem("token");
      return false;
    }
  };

  return isTokenValid() ? <Outlet /> : <Navigate to="/login" replace />;
};

export default PrivateRoute;
