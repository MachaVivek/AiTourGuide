import axios from "axios";
import { store } from "../store/store";
import { logOut, updateAccessToken } from "@/store/slices/authSlice";

// Assuming your FastAPI backend runs on localhost:8000
const API_BASE_URL = "http://localhost:8000/api";

export const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Crucial: This ensures the HTTP-Only refresh token cookie is sent
});

// Request Interceptor: Attach the access token
axiosInstance.interceptors.request.use(
  (config) => {
    const state = store.getState();
    const token = state.auth.accessToken;
    
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle 401s and refresh token
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If error is 401 Unauthorized and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Try to get a new access token (this automatically sends the refresh_token cookie)
        const response = await axios.post(`${API_BASE_URL}/users/refresh-token`, {}, { withCredentials: true });
        const { access_token } = response.data;

        store.dispatch(updateAccessToken(access_token));
        originalRequest.headers.Authorization = `Bearer ${access_token}`;
        return axiosInstance(originalRequest); // Retry the original request
      } catch (refreshError) {
        store.dispatch(logOut()); // If refresh fails (e.g., refresh token expired), log out completely
      }
    }

    return Promise.reject(error);
  }
);
