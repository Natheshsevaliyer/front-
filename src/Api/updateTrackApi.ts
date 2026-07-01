import apiClient from "./axiosConfig";

export const fetchOrdersApi = async () => {
  const res = await apiClient.get("/tracking/ready-orders", {
  });

  return res.data?.data?.items || [];
};
export const bulkUpdateApi = async (orderIds: string[], processId: number) => {
  const res = await apiClient.post("/tracking/bulk-update", {
    order_ids: orderIds,
    process_id: processId,
    force_update: true,
  });

  return res.data;
};