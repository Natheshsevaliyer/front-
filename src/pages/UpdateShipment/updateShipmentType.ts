
export interface Order {
  key: string;
  serialNumber: number;
  orderId: string;
  orderDate: string;
  sku: string;
  orderState: string;
  trackingNumber?: string;
  campaignNumber?: string;
  status?: string;
}