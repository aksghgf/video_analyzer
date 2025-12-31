import axios from 'axios';

// Configure axios base URL from environment variable
const API_URL = import.meta.env.VITE_API_URL || '';

if (API_URL) {
  axios.defaults.baseURL = API_URL;
}

export default axios;

