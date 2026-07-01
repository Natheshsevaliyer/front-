// src/hooks/useShipment.ts
import { useState,useEffect } from "react";
import type { Dayjs } from "dayjs";
import type { Order } from "./updateShipmentType";
import { fetchShipmentByDateApi, confirmShipmentApi, fetchBatchStatusApi } from "../../Api/updateShipmentApi";

export const useShipment = () => {
  const [fromDate, setFromDate] = useState<Dayjs | null>(null);
  const [toDate, setToDate] = useState<Dayjs | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const fetchOrders = async () => {
    setError("");
    setHasSearched(true);


    try {
      setLoading(true);
     const response = await fetchShipmentByDateApi();

      const shipments = response?.data?.items || [];

      const formattedOrders: Order[] = shipments.map((item: any, index: number) => ({
        key: item.id.toString(),
        serialNumber: index + 1,
        orderId: item.order_id,
        orderDate: item.order_date?.split("T")[0],
        sku: item.ean_code,
        orderState: item.order_state,
        trackingNumber: item.tracking_number,
        campaignNumber: item.campaign_number,
        status: item.shipment_confirmed ? "completed" : "processing",
      }));

      setOrders(formattedOrders);
      setSelectedKeys([]);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to fetch shipments");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
  fetchOrders();
}, []);

  const startPolling = (batchId: string) => {
    const interval = setInterval(async () => {
      try {
        const response = await fetchBatchStatusApi(batchId);
        const batchStatus = response?.data?.status; 

        if (batchStatus === "Completed") {
          clearInterval(interval);
          await fetchOrders();
          setProcessing(false);
        }
      } catch {
        clearInterval(interval);
        setProcessing(false);
        setError("Batch status check failed");
      }
    }, 2000);
  };

  const confirmUpdate = async () => {
    try {
      setUpdating(true);
      const selectedOrderIds = orders.filter((o) => selectedKeys.includes(o.key)).map((o) => o.orderId);

      const response = await confirmShipmentApi(selectedOrderIds);

     const batchId = response?.data?.batch_id; // <-- correct path
    if (batchId) {
      setProcessing(true); // modal opens
      startPolling(batchId);
    }
    } catch {
      setError("Failed to confirm shipment");
    } finally {
      setUpdating(false);
    }
  };

  return {
    fromDate,
    toDate,
    setFromDate,
    setToDate,
    orders,
    selectedKeys,
    setSelectedKeys,
    loading,
    updating,
    processing,
    error,
    hasSearched,
    fetchOrders,
    confirmUpdate
  };
};