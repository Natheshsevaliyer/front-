import apiClient from "./axiosConfig";

// Generate labels
export const generateLabelsApi = async (srp: string, quantity?: number, startDate?: string | null,
  endDate?: string | null, orderId?: string, label_count?: number) => {
  const res = await apiClient.post("/orders/generate-labels", { srp, quantity,start_date: startDate,
    end_date: endDate, order_id: orderId, label_count: label_count });
  return res.data; // { process_id: number }
};

// Polling process status
export const fetchProcessStatusApi = async (processId: number) => {
  const res = await apiClient.get(`/orders/process/${processId}/status`);
  return res.data;
};