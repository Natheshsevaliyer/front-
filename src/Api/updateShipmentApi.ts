import apiClient from "./axiosConfig";

export const fetchShipmentByDateApi = async (
) => {
  const res = await apiClient.get("/shipment/ready-orders", {
  });
  return res.data;
};

export const confirmShipmentApi = async (
  orderIds: string[]
) => {
  const res = await apiClient.post("/shipment/confirm", {
    order_ids: orderIds,
    validate_only: false,
    force_confirm: true,
  });
  return res.data;
};
export const fetchBatchStatusApi = async (batchId: string) => {
  const res = await apiClient.get(`/shipment/batch/${batchId}/status`);
  return res.data;
};