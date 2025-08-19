// Mock authentication service for development
// This stores data in localStorage and simulates API responses

const USERS_KEY = 'mock_users';
const JOBS_KEY = 'mock_jobs';
const TOKEN_KEY = 'auth_token';

// Helper to get users from localStorage
const getUsers = () => {
  const users = localStorage.getItem(USERS_KEY);
  return users ? JSON.parse(users) : [];
};

// Helper to save users to localStorage
const saveUsers = (users) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

// Helper to get jobs from localStorage
const getJobs = () => {
  const jobs = localStorage.getItem(JOBS_KEY);
  return jobs ? JSON.parse(jobs) : [];
};

// Helper to save jobs to localStorage
const saveJobs = (jobs) => {
  localStorage.setItem(JOBS_KEY, JSON.stringify(jobs));
};

// Generate mock JWT token
const generateToken = (user) => {
  const payload = {
    id: user.id,
    email: user.email,
    name: user.name,
    exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60), // 24 hours
  };
  return btoa(JSON.stringify(payload));
};

export const mockAuth = {
  // Register a new user
  register: async (userData) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const users = getUsers();
        
        // Check if user already exists
        const existingUser = users.find(user => user.email === userData.email);
        if (existingUser) {
          reject({
            response: {
              status: 409,
              data: { message: "Email already exists" }
            }
          });
          return;
        }

        // Create new user
        const newUser = {
          id: Date.now().toString(),
          name: userData.name,
          email: userData.email,
          password: userData.password, // In real app, this would be hashed
          createdAt: new Date().toISOString()
        };

        users.push(newUser);
        saveUsers(users);

        resolve({
          data: {
            message: "User registered successfully",
            user: {
              id: newUser.id,
              name: newUser.name,
              email: newUser.email
            }
          }
        });
      }, 1000); // Simulate network delay
    });
  },

  // Login user
  login: async (credentials) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const users = getUsers();
        
        const user = users.find(u => 
          u.email === credentials.email && u.password === credentials.password
        );

        if (!user) {
          reject({
            response: {
              status: 401,
              data: { message: "Invalid email or password" }
            }
          });
          return;
        }

        const token = generateToken(user);
        
        resolve({
          data: {
            token,
            user: {
              id: user.id,
              name: user.name,
              email: user.email
            }
          }
        });
      }, 1000); // Simulate network delay
    });
  },

  // Get current user from token
  getCurrentUser: () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;

    try {
      const payload = JSON.parse(atob(token));
      if (payload.exp * 1000 < Date.now()) {
        localStorage.removeItem(TOKEN_KEY);
        return null;
      }
      return payload;
    } catch {
      return null;
    }
  },

  // Get all jobs for the current user
  getJobs: async (token) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          // Verify token
          const payload = JSON.parse(atob(token));
          if (payload.exp * 1000 < Date.now()) {
            reject({
              response: {
                status: 401,
                data: { message: "Token expired" }
              }
            });
            return;
          }

          const jobs = getJobs();
          // Filter jobs for the current user
          const userJobs = jobs.filter(job => job.userId === payload.id);

          resolve({
            data: {
              jobs: userJobs,
              count: userJobs.length
            }
          });
        } catch (error) {
          reject({
            response: {
              status: 401,
              data: { message: "Invalid token" }
            }
          });
        }
      }, 500); // Simulate network delay
    });
  },

  // Create a new job
  createJob: async (jobData, token) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          // Verify token
          const payload = JSON.parse(atob(token));
          if (payload.exp * 1000 < Date.now()) {
            reject({
              response: {
                status: 401,
                data: { message: "Token expired" }
              }
            });
            return;
          }

          const jobs = getJobs();

          const newJob = {
            _id: Date.now().toString(),
            company: jobData.company,
            position: jobData.position,
            status: jobData.status || 'pending',
            userId: payload.id,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };

          jobs.push(newJob);
          saveJobs(jobs);

          resolve({
            data: {
              job: newJob,
              message: "Job created successfully"
            }
          });
        } catch (error) {
          reject({
            response: {
              status: 401,
              data: { message: "Invalid token" }
            }
          });
        }
      }, 500); // Simulate network delay
    });
  },

  // Get a single job by ID
  getJobById: async (jobId, token) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          // Verify token
          const payload = JSON.parse(atob(token));
          if (payload.exp * 1000 < Date.now()) {
            reject({
              response: {
                status: 401,
                data: { message: "Token expired" }
              }
            });
            return;
          }

          const jobs = getJobs();
          const job = jobs.find(j => j._id === jobId && j.userId === payload.id);

          if (!job) {
            reject({
              response: {
                status: 404,
                data: { message: "Job not found" }
              }
            });
            return;
          }

          resolve({
            data: { job }
          });
        } catch (error) {
          reject({
            response: {
              status: 401,
              data: { message: "Invalid token" }
            }
          });
        }
      }, 500); // Simulate network delay
    });
  },

  // Update a job
  updateJob: async (jobId, jobData, token) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          // Verify token
          const payload = JSON.parse(atob(token));
          if (payload.exp * 1000 < Date.now()) {
            reject({
              response: {
                status: 401,
                data: { message: "Token expired" }
              }
            });
            return;
          }

          const jobs = getJobs();
          const jobIndex = jobs.findIndex(j => j._id === jobId && j.userId === payload.id);

          if (jobIndex === -1) {
            reject({
              response: {
                status: 404,
                data: { message: "Job not found" }
              }
            });
            return;
          }

          // Update job
          jobs[jobIndex] = {
            ...jobs[jobIndex],
            ...jobData,
            updatedAt: new Date().toISOString()
          };

          saveJobs(jobs);

          resolve({
            data: {
              job: jobs[jobIndex],
              message: "Job updated successfully"
            }
          });
        } catch (error) {
          reject({
            response: {
              status: 401,
              data: { message: "Invalid token" }
            }
          });
        }
      }, 500); // Simulate network delay
    });
  },

  // Delete a job
  deleteJob: async (jobId, token) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          // Verify token
          const payload = JSON.parse(atob(token));
          if (payload.exp * 1000 < Date.now()) {
            reject({
              response: {
                status: 401,
                data: { message: "Token expired" }
              }
            });
            return;
          }

          const jobs = getJobs();
          const jobIndex = jobs.findIndex(j => j._id === jobId && j.userId === payload.id);

          if (jobIndex === -1) {
            reject({
              response: {
                status: 404,
                data: { message: "Job not found" }
              }
            });
            return;
          }

          // Remove job
          jobs.splice(jobIndex, 1);
          saveJobs(jobs);

          resolve({
            data: {
              message: "Job deleted successfully"
            }
          });
        } catch (error) {
          reject({
            response: {
              status: 401,
              data: { message: "Invalid token" }
            }
          });
        }
      }, 500); // Simulate network delay
    });
  }
};
