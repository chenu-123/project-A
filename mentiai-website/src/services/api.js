const API_BASE = 'http://localhost:5000/api';

// Helper function for API calls
export const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE}${endpoint}`;
  const token = localStorage.getItem('token');
  
  const defaultOptions = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { 'Authorization': token }),
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, { ...defaultOptions, ...options });
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'API request failed');
    }
    
    return data;
  } catch (error) {
    console.error('API request error:', error);
    throw error;
  }
};

// Auth API calls
export const authAPI = {
  login: (username, password) => {
    return apiRequest('/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  validateToken: (token) => {
    return apiRequest('/validate-token', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  },

  logout: (token) => {
    return apiRequest('/logout', {
      method: 'POST',
      body: JSON.stringify({ token }),
    });
  },
};

// Chat API calls
export const chatAPI = {
  getSuggestions: () => {
    return apiRequest('/chat/suggestions');
  },

  sendMessage: (message) => {
    return apiRequest('/chat/message', {
      method: 'POST',
      body: JSON.stringify({ message }),
    });
  },
};

// Health check
export const healthCheck = () => {
  return apiRequest('/health');
};