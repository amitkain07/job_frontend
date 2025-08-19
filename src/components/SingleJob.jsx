import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import {
  MdOutlineDeleteOutline,
  MdSystemSecurityUpdateGood,
} from "react-icons/md";
import { mockAuth } from "../services/mockAuth";

const SingleJob = () => {
  const [data, setData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [company, setCompany] = useState("");
  const [position, setPosition] = useState("");
  const [status, setStatus] = useState("pending");
  const [useMockJobs, setUseMockJobs] = useState(true); // Default to mock since API is broken
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const getData = async () => {
      try {
        setLoading(true);
        setError(null);
        const token = localStorage.getItem("token");

        if (!token) {
          throw new Error("No token found");
        }

        let res;

        if (useMockJobs) {
          console.log("Fetching job with mock API, ID:", id);
          res = await mockAuth.getJobById(id, token);
        } else {
          console.log("Fetching job with real API, ID:", id);
          res = await axios.get(
            `https://job-backend-smoky.vercel.app/api/v1/jobs/${id}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
        }

        console.log("Job data received:", res.data);
        setData(res.data);
        setCompany(res.data.job.company);
        setPosition(res.data.job.position);
        setStatus(res.data.job.status || "pending");
      } catch (error) {
        console.error("Error fetching job:", error);
        setError(error.response?.data?.message || error.message || "Job not found");
        setData(null);
      } finally {
        setLoading(false);
      }
    };

    getData();
  }, [id, useMockJobs]);

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this job?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Unauthorized: No token found");

      if (useMockJobs) {
        console.log("Deleting job with mock API, ID:", id);
        await mockAuth.deleteJob(id, token);
      } else {
        console.log("Deleting job with real API, ID:", id);
        await axios.delete(
          `https://job-backend-smoky.vercel.app/api/v1/jobs/${id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
      }

      setData(null);
      alert("Job deleted successfully!");
      navigate("/dashboard"); // Redirect user to the jobs page
    } catch (error) {
      console.error("Error deleting job:", error);
      alert("Error deleting job: " + (error.response?.data?.message || error.message));
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");

      let res;

      if (useMockJobs) {
        console.log("Updating job with mock API, ID:", id);
        res = await mockAuth.updateJob(id, { company, position, status }, token);
      } else {
        console.log("Updating job with real API, ID:", id);
        res = await axios.patch(
          `https://job-backend-smoky.vercel.app/api/v1/jobs/${id}`,
          { company, position, status },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }

      setData(res.data);
      setIsEditing(false); // Hide form after successful update
      alert("Job updated successfully!");
    } catch (error) {
      console.error("Error updating job:", error);
      alert("Error updating job: " + (error.response?.data?.message || error.message));
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-xl text-gray-600">Loading job...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto">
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

        <div className="flex items-center justify-center">
          {data ? (
            <div className="bg-white shadow-xl rounded-xl p-8 max-w-lg w-full relative transition-all duration-300">
              <h1 className="text-3xl font-bold text-gray-800">{data.job.company}</h1>
              <p className="text-lg text-gray-600 mt-2">{data.job.position}</p>
              <div className="mt-2">
                <span className={`inline-block px-3 py-1 text-sm rounded-full ${
                  data.job.status === "pending"
                    ? "bg-yellow-300"
                    : data.job.status === "declined"
                    ? "bg-red-300"
                    : "bg-green-300"
                }`}>
                  {data.job.status}
                </span>
              </div>

              <div className="flex items-center gap-4 mt-6">
                <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-5 rounded-lg transition-all duration-300 cursor-pointer">
                  Apply Here
                </button>
                <button
                  className="text-green-600 hover:text-green-700 text-3xl cursor-pointer transition-transform transform hover:scale-110 absolute right-18 top-10"
                  onClick={() => setIsEditing(true)} // Show update form
                  title="Edit Job"
                >
                  <MdSystemSecurityUpdateGood />
                </button>
                <button
                  className="text-red-600 hover:text-red-700 text-3xl cursor-pointer transition-transform transform hover:scale-110 absolute right-18"
                  onClick={handleDelete}
                  title="Delete Job"
                >
                  <MdOutlineDeleteOutline />
                </button>
              </div>

              {/* Update Form */}
              {isEditing && (
                <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
                  <div className="bg-white p-6 rounded-lg shadow-lg w-96 relative">
                    <h2 className="text-2xl font-semibold text-gray-700 mb-4">Update Job</h2>
                    <form onSubmit={handleUpdate} className="space-y-4">
                      <div>
                        <label className="block text-gray-600 font-medium">Company</label>
                        <input
                          type="text"
                          value={company}
                          onChange={(e) => setCompany(e.target.value)}
                          className="w-full p-2 mt-1 border rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-gray-600 font-medium">Position</label>
                        <input
                          type="text"
                          value={position}
                          onChange={(e) => setPosition(e.target.value)}
                          className="w-full p-2 mt-1 border rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-gray-600 font-medium">Status</label>
                        <select
                          value={status}
                          onChange={(e) => setStatus(e.target.value)}
                          className="w-full p-2 mt-1 border rounded-md focus:ring-2 focus:ring-blue-400 outline-none"
                        >
                          <option value="pending">Pending</option>
                          <option value="interview">Interview</option>
                          <option value="declined">Declined</option>
                        </select>
                      </div>
                      <div className="flex justify-between">
                        <button
                          type="button"
                          onClick={() => setIsEditing(false)} // Close form
                          className="bg-gray-400 text-white p-2 rounded-md hover:bg-gray-500 transition duration-300"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="bg-green-500 text-white p-2 rounded-md hover:bg-green-600 transition duration-300"
                        >
                          Update
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center">
              <div className="text-gray-600 text-lg mb-4">
                {error || "Job not found or has been deleted."}
              </div>
              <button
                onClick={() => navigate("/dashboard")}
                className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition duration-300"
              >
                Back to Dashboard
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SingleJob;
