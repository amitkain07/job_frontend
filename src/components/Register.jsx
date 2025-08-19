import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { mockAuth } from "../services/mockAuth";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [useMockAuth, setUseMockAuth] = useState(true); // Default to mock auth since API is broken
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsLoading(true);

    // Basic validation
    if (!name || !email || !password) {
      setError("Please fill in all fields");
      setIsLoading(false);
      return;
    }

    if (name.length < 2) {
      setError("Name must be at least 2 characters long");
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      setIsLoading(false);
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address");
      setIsLoading(false);
      return;
    }

    try {
      console.log("Attempting registration with:", { name, email, password: "***" });

      let res;

      if (useMockAuth) {
        console.log("Using mock authentication");
        res = await mockAuth.register({ name, email, password });
      } else {
        console.log("Using real API");
        res = await axios.post(
          "https://job-backend-smoky.vercel.app/api/v1/auth/register",
          {
            name,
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

      console.log("Registration response:", res.data);

      setName('');
      setEmail('');
      setPassword('');
      setSuccess("Registration successful! Redirecting to login...");

      // Delay navigation to show success message
      setTimeout(() => {
        navigate('/login');
      }, 2000);

    } catch (error) {
      console.error("Registration failed:", error);
      console.error("Error response:", error.response?.data);
      console.error("Error status:", error.response?.status);
      console.error("Error headers:", error.response?.headers);
      console.error("Full error object:", JSON.stringify(error.response, null, 2));

      // Display user-friendly error message
      if (error.response?.data?.message) {
        setError(error.response.data.message);
      } else if (error.response?.data?.error) {
        setError(error.response.data.error);
      } else if (error.response?.status === 400) {
        setError("Invalid registration data. Please check your information.");
      } else if (error.response?.status === 409) {
        setError("Email already exists. Please use a different email or try logging in.");
      } else if (error.response?.status === 422) {
        setError("Invalid email format or password requirements not met.");
      } else if (error.response?.status >= 500) {
        setError(`Server error (${error.response?.status}). Please try again later or contact support.`);
      } else if (error.code === 'NETWORK_ERROR' || !error.response) {
        setError("Network error. Please check your connection and try again.");
      } else {
        setError(`Registration failed: ${error.message}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-lg w-96">
        <h2 className="text-2xl font-semibold text-center text-gray-700 mb-6">
          Register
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
          {success && (
            <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded">
              {success}
            </div>
          )}
          <div>
            <label htmlFor="name" className="block text-gray-600 font-medium">
              Name:
            </label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-2 mt-1 border rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
            />
          </div>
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
            {isLoading ? "Registering..." : "Register"}
          </button>
        </form>
        <div className="text-center mt-4">
          <span className="text-gray-600">Already registered? </span>{" "}
          <Link className="text-blue-600 hover:underline" to="/login">
            Login here
          </Link>
        </div>

        {/* Debug section - remove in production */}
        <div className="mt-4 text-center">
          <button
            type="button"
            onClick={async () => {
              try {
                console.log("Testing registration API connectivity...");
                const response = await fetch("https://job-backend-smoky.vercel.app/api/v1/auth/register", {
                  method: "POST",
                  headers: {
                    "Content-Type": "application/json",
                  },
                  body: JSON.stringify({
                    name: "Test User",
                    email: "test@example.com",
                    password: "test123456"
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
            Test Registration API (Debug)
          </button>
        </div>
      </div>
    </div>
  );
};

export default Register;
