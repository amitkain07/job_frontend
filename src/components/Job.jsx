import React, { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { mockAuth } from "../services/mockAuth";

const Job = () => {
  const [company, setCompany] = useState("");
  const [position, setPosition] = useState("");
  const [status, setStatus] = useState("pending");
  const [useMockJobs, setUseMockJobs] = useState(true); // Default to mock since API is broken

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Unauthorized: No token found");

      let res;

      if (useMockJobs) {
        console.log("Creating job with mock API");
        res = await mockAuth.createJob({ company, position, status }, token);
      } else {
        console.log("Creating job with real API");
        res = await axios.post(
          "https://job-backend-smoky.vercel.app/api/v1/jobs",
          {
            company,
            position,
            status,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      }

      setCompany('');
      setPosition('');
      setStatus('pending');
      console.log("Job created:", res.data);
      alert("Job created successfully!");
    } catch (error) {
      console.error("Error creating job:", error);
      alert("Error creating job: " + (error.response?.data?.message || error.message));
    }
  };
  
  return (
    <div className=" relative flex justify-center items-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-lg shadow-lg w-96">
        <h2 className="text-2xl font-semibold text-center text-gray-700 mb-6">
          Add Job
        </h2>

        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={useMockJobs}
              onChange={(e) => setUseMockJobs(e.target.checked)}
              className="rounded"
            />
            <span className="text-sm text-yellow-800">
              Use Mock Jobs (API is having issues)
            </span>
          </label>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="company" className="block text-gray-600 font-medium">
              Company
            </label>
            <input
              type="text"
              placeholder="Enter Company Name"
              id="company"
              name="company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="w-full p-2 mt-1 border rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
            />
          </div>
          <div>
            <label htmlFor="position" className="block text-gray-600 font-medium">
              Position
            </label>
            <input
              type="text"
              placeholder="Enter Position"
              id="position"
              name="position"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              className="w-full p-2 mt-1 border rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
            />
          </div>
          <div>
            <label htmlFor="status" className="block text-gray-600 font-medium">
              Status
            </label>
            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full p-2 mt-1 border rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
            >
              <option value="interview">Interview</option>
              <option value="declined">Declined</option>
              <option value="pending">Pending</option>
            </select>
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700 transition duration-300"
          >
            Submit
          </button>
        </form>
      </div>
      <Link className='absolute top-2 right-4' to='/dashboard'>
        Dashboard
      </Link>
    </div>
  );
};

export default Job;
