import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api/v1";

if (!import.meta.env.VITE_API_URL) {
  console.warn(
    "VITE_API_URL is not set; defaulting to http://localhost:8000/api/v1."
  );
}

const apiClient = axios.create({
  baseURL,
  withCredentials: true, // MANDATORY: Allows the browser to send cookies to the API

  headers: {
    "Content-Type": "application/json",
    "X-Requested-With": "XMLHttpRequest", // MANDATORY: Required for the Backend CSRF middleware
  },
});
console.log("BASE URL:", baseURL);

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    const isAuthEndpoint = original?.url?.includes("/auth/login") || original?.url?.includes("/auth/refresh");

    // On 401, attempt refresh once (unless the request was to auth endpoints)
    if (error.response?.status === 401 && !isAuthEndpoint && !original?._retry) {
      original._retry = true;
      try {
        await apiClient.post("/auth/refresh", {}); // backend uses refresh cookie to issue new access cookie
        return apiClient(original);
      } catch (refreshErr) {
        // Refresh failed — clear stored user and redirect to login
        try {
          localStorage.removeItem("user");
        } catch {}
        if (window.location.pathname !== "/") {
          window.location.href = "/";
        }
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;