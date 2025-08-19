import React, { useState, useEffect } from "react";
import axios from "axios";
import { VscAzureDevops } from "react-icons/vsc";
import { Link } from "react-router-dom";
import { mockAuth } from "../services/mockAuth";

const Home = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [useMockJobs, setUseMockJobs] = useState(true); // Default to mock since API is broken

  useEffect(() => {
    const getData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Unauthorized: No token found");

        let res;

        if (useMockJobs) {
          console.log("Using mock jobs");
          res = await mockAuth.getJobs(token);
        } else {
          console.log("Using real API for jobs");
          res = await axios.get(
            "https://job-backend-smoky.vercel.app/api/v1/jobs",
            {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );
        }

        setData(res.data.jobs || []);
        console.log("Jobs loaded:", res.data.jobs);
      } catch (error) {
        console.error("Error fetching jobs:", error);
        setError(error.response?.data?.message || "Error fetching jobs");
      } finally {
        setLoading(false);
      }
    };
    getData();
  }, [useMockJobs]);

  if (loading) return <div className="text-center mt-5">Loading...</div>;
  if (error)
    return <div className="text-center text-red-500 mt-5">{error}</div>;

  return (
    <div className="p-6 relative">
      <h2 className="text-2xl font-semibold text-center mb-6">Job Listings</h2>
      <Link className="absolute top-2 right-4" to='/job'>Create job</Link>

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
      {data.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.map((item) => (
            <div
              key={item._id}
              className="bg-white p-4 shadow-md rounded-lg relative"
            >
              <h3 className="text-xl font-bold">{item.company}</h3>
              <p className="text-gray-600">Position: {item.position}</p>
              <span
                className={`inline-block px-3 py-1 mt-2 text-sm rounded-full ${
                  item.status === "pending"
                    ? "bg-yellow-300"
                    : item.status === "declined"
                    ? "bg-red-300"
                    : "bg-green-300"
                }`}
              >
                {item.status}
              </span>
              <div className="absolute top-2 right-2 cursor-pointer text-xl text-gray-600 hover:text-gray-800">
                <Link to={`/singlejob/${item._id}`}>
                  <VscAzureDevops />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
      <div className="relative">
        <p className="text-center text-gray-500">No jobs found</p>
        <Link className="absolute top-2 right-4" to='/job'>Create job</Link>
        </div>
      )}
    </div>
  );
};

export default Home;
