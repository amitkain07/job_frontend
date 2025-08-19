import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../index.css";
import axios from "axios";
import { mockAuth } from "../services/mockAuth";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [useMockAuth, setUseMockAuth] = useState(true); // Default to mock auth since API is broken
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    // Basic validation
    if (!email || !password) {
      setError("Please fill in all fields");
      setIsLoading(false);
      return;
    }

    try {
      console.log("Attempting login with:", { email, password: "***" });

      let res;

      if (useMockAuth) {
        console.log("Using mock authentication");
        res = await mockAuth.login({ email, password });
      } else {
        console.log("Using real API");
        res = await axios.post(
          "https://job-backend-smoky.vercel.app/api/v1/auth/login",
          {
            email,
            password,
          },
          {
            headers: {
              'Content-Type': 'application/json',
            }
          }
        );
      }

      console.log("Login response:", res.data);

      // Get JWT token from response
      const token = res.data.token;

      if (!token) {
        throw new Error("No token received from server");
      }

      // Save token in localStorage
      localStorage.setItem("token", token);
      console.log("Token saved to localStorage:", token);

      setEmail("");
      setPassword("");

      console.log("Navigating to dashboard...");
      navigate("/dashboard", { replace: true });
      console.log("Login successful - navigation triggered");
    } catch (error) {
      console.error("Login failed:", error);
      console.error("Error response:", error.response?.data);
      console.error("Error status:", error.response?.status);
      console.error("Error headers:", error.response?.headers);

      // Display user-friendly error message
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else if (error.response?.data?.error) {
        setError(error.response.data.error);
      } else if (error.response?.status === 401) {
        setError("Invalid email or password. Please check your credentials.");
      } else if (error.response?.status === 400) {
        setError("Bad request. Please check your email and password format.");
      } else if (error.response?.status === 404) {
        setError("Login endpoint not found. Please contact support.");
      } else if (error.response?.status >= 500) {
        setError("Server error. Please try again later.");
      } else if (error.code === 'NETWORK_ERROR' || !error.response) {
        setError("Network error. Please check your connection and try again.");
      } else {
        setError(`Login failed: ${error.message}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-lg w-96">
        <h2 className="text-2xl font-semibold text-center text-gray-700 mb-6">
          Login
        </h2>
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={useMockAuth}
              onChange={(e) => setUseMockAuth(e.target.checked)}
              className="rounded"
            />
            <span className="text-sm text-yellow-800">
              Use Mock Authentication (API is having issues)
            </span>
          </label>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}
          <div>
            <label htmlFor="email" className="block text-gray-600 font-medium">
              Email:
            </label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-2 mt-1 border rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="password"
              className="block text-gray-600 font-medium"
            >
              Password:
            </label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-2 mt-1 border rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 transition duration-300 disabled:bg-blue-300 disabled:cursor-not-allowed"
          >
            {isLoading ? "Logging in..." : "Login"}
          </button>
        </form>

        <div className="text-center mt-4">
          <span className="text-gray-600">New here?</span>{" "}
          <Link to="/register" className="text-blue-600 hover:underline">
            Register here
          </Link>
        </div>

        {/* Debug section - remove in production */}
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={async () => {
              try {
                console.log("Testing API connectivity...");
                const response = await fetch("https://job-backend-smoky.vercel.app/api/v1/auth/login", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    email: "test@test.com",
                    password: "test123"
                  })
                });
                console.log("API Response status:", response.status);
                const data = await response.text();
                console.log("API Response body:", data);
              } catch (err) {
                console.error("API Test failed:", err);
              }
            }}
            className="text-xs text-gray-500 underline"
          >
            Test API (Debug)
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
