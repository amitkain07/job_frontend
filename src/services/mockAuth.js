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
  }
};
