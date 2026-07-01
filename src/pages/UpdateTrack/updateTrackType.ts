/* ================= TYPES ================= */

export type OrderStatus = "pending" | "processing" | "completed";

export interface Order {
  key: string;
  serialNumber: number;
  trackingNumber: number;
  campaignNumber: number;
  labelStatus: string;
  orderId: string;
  orderDate: string;
  sku?: string;
  orderState: string;
  status: OrderStatus;
  process_id: number;
}
export interface BackendOrder {
  order_id: string;
  order_date: string;
  campaign_number: number;
  tracking_number: number;
  country: string;
  carrier: string;
  order_state: string;
  tracking_status: string;
  label_status: string;
  process_id: number;
}