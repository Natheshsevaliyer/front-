import apiClient from "./axiosConfig";
// Login API
export const loginApi = async (email: string, password: string) => {
  const response = await apiClient.post("/auth/login", { email, password });
  return response.data; 
};
// Forgot password
export const forgotPasswordApi = async (email: string) => {
  const response = await apiClient.post("/auth/forgot-password", { email });
  return response.data;
};
// Change password
export interface ChangePasswordPayload {
  old_password: string;
  new_password: string;
  confirm_password: string;
}
export const changePasswordApi = async (payload: ChangePasswordPayload) => {
  const res = await apiClient.post("/auth/change-password", payload);
  return res.data;
};

//fetch Profile
export interface UserResponse {
  success: boolean;
  message: string | null;
  data: {
    id: number;
    email: string;
    username: string;
    created_at: string;
    updated_at: string;
  } | null;
  error: string | null;
  timestamp: string;
}

// Fetch current user
export const fetchCurrentUserApi = async (): Promise<UserResponse> => {
  const res = await apiClient.get("/auth/me");
  return res.data;
};
// Logout API
export const logoutApi = async () => {
  // Just hit the endpoint; browser sends the cookies, backend clears them
  return apiClient.post("/auth/logout", {}); 
};
// Update Reset Password (if you had a direct call there) or Refresh
// Usually, you don't even need a manual 'refreshTokenApi' call 
// if you handle it via axios interceptors, but if you do:
export const refreshTokenApi = async () => {
  return apiClient.post("/auth/refresh", {}); // Body is empty now
};

// Reset Password
export interface ResetPasswordPayload {
  token: string;
  new_password: string;
  confirm_password: string;
}

export const resetPasswordApi = async (
  payload: ResetPasswordPayload
) => {
  const res = await apiClient.post(
    "/auth/reset-password",
    payload
  );
  return res.data;
};