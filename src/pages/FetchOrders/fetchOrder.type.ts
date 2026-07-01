// fetchOrder.type.ts

export interface ApiOrder {
  order_id: string;
  order_date: string;
  campaign_number: string;
  label_generated_count: number;
  order_state: string;
}

export interface OrderRow {
  key: string;
  serialNumber: number;
  orderId: string;
  orderDate: string;
  campaignNumber: string;
  labelGeneratedCount: number;
  orderState: string;
}

export interface OrdersResponse {
  data: {
    items: ApiOrder[];
    total: number;
  };
}