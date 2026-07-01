import { useQuery } from "@tanstack/react-query";
import { getDashboardData } from "../../Api/dashboardApi";
import type { ChartItem, DashboardData } from "./Dashboard.type";

//format function
const formatData = (months: string[], data: number[]): ChartItem[] =>
  months.map((m, i) => ({
    name: m,
    value: typeof data[i] === "number" ? data[i] : 0,
  }));

const fetchDashboard = async (): Promise<DashboardData> => {
  const res = await getDashboardData();
  const response = res?.data?.data;

  if (
    !response ||
    !response.charts ||
    !response.charts.labels ||
    !response.charts.tracking ||
    !response.charts.shipments
  ) {
    throw new Error("Invalid API response");
  }

  return response;
};

export default function useDashboardHooks() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["dashboard"],
    queryFn: fetchDashboard,
    staleTime: 1000 * 20, // 20 seconds
    retry: 2,
    refetchOnWindowFocus: false,

    select: (data) => ({
      raw: data,
      chartData: formatData(
        data.charts?.labels?.months ?? [],
        data.charts?.labels?.data ?? []
      ),
      trackingData: formatData(
        data.charts?.tracking?.months ?? [],
        data.charts?.tracking?.data ?? []
      ),
      shipmentData: formatData(
        data.charts?.shipments?.months ?? [],
        data.charts?.shipments?.data ?? []
      ),
    }),
  });

  return {
    data: data?.raw,
    chartData: data?.chartData ?? [],
    trackingData: data?.trackingData ?? [],
    shipmentData: data?.shipmentData ?? [],
    isLoading,
    error: error instanceof Error ? error.message : null,
  };
}