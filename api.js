import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:4000/api', // change if your server differs
  withCredentials: true
});

export default api;
