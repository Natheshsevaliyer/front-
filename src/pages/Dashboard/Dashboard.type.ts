export interface DashboardData {
  stats: {
    total_labels: number;
    total_tracking: number;
    total_shipments: number;
    today_labels: number;
    today_tracking: number;
    today_shipments: number;
  };
  user?: {
    greeting?: string;
    role?: string;
  };
  charts?: {
  labels?: { months: string[]; data: number[] };
  shipments?: { months: string[]; data: number[] };
  tracking?: { months: string[]; data: number[] };
};
}

export interface ChartItem {
  name: string;
  value: number;
}