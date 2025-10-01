import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:3001/api', // Adjust the base URL according to your backend server
  headers: {
    'Content-Type': 'application/json',
  },
});

export default axiosInstance;