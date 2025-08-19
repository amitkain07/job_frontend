import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

const PrivateRoute = () => {
  const token = localStorage.getItem("token");
  console.log("PrivateRoute - Token from localStorage:", token);

  const isTokenValid = () => {
    if (!token) {
      console.log("PrivateRoute - No token found");
      return false;
    }

    try {
      // First, try to decode as a proper JWT (3 parts separated by dots)
      if (token.split('.').length === 3) {
        console.log("PrivateRoute - Decoding as JWT");
        const decoded = jwtDecode(token);
        const isValid = decoded.exp * 1000 > Date.now();
        console.log("PrivateRoute - JWT valid:", isValid, "exp:", decoded.exp, "now:", Date.now()/1000);
        return isValid;
      }
      // Otherwise, assume it's our mock token (base64 encoded JSON)
      else {
        console.log("PrivateRoute - Decoding as mock token");
        const decoded = JSON.parse(atob(token));
        const isValid = decoded.exp * 1000 > Date.now();
        console.log("PrivateRoute - Mock token valid:", isValid, "exp:", decoded.exp, "now:", Date.now()/1000);
        return isValid;
      }
    } catch (error) {
      console.error("Token validation error:", error);
      // If token is invalid, remove it
      localStorage.removeItem("token");
      return false;
    }
  };

  const tokenValid = isTokenValid();
  console.log("PrivateRoute - Final token validation result:", tokenValid);

  return tokenValid ? <Outlet /> : <Navigate to="/login" replace />;
};

export default PrivateRoute;
