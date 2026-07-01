import apiClient from "./axiosConfig";

export const getDashboardData = () => {
  return apiClient.get("/dashboard/simple");
};