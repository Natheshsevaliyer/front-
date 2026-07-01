import { useQuery } from "@tanstack/react-query";
import { fetchOrdersApi } from "../../Api/fetchApi";
import type { ApiOrder, OrderRow } from "./fetchOrder.type";

const formatOrders = (items: ApiOrder[]): OrderRow[] =>
  items.map((item, index) => ({
    key: item.order_id,
    serialNumber: index + 1,
    orderId: item.order_id,
    orderDate: item.order_date,
    campaignNumber: item.campaign_number,
    labelGeneratedCount: item.label_generated_count,
    orderState: item.order_state,
  }));

export const useFetchOrders = (page: number, limit: number) => {
  return useQuery({
    queryKey: ["orders", page, limit],

    queryFn: async () => {
      const response = await fetchOrdersApi(page, limit);

      console.log("========== API RESPONSE ==========");
      console.log(response);

      console.log("========== ITEMS ==========");
      console.log(response.items);

      console.log("========== TOTAL ==========");
      console.log(response.total);

      return response;
    },

    select: (data) => {
      console.log("========== SELECT DATA ==========");
      console.log(data);

      const generatedCount = data.items.filter(
        (item) => item.label_generated_count > 0
      ).length;

      const nonGeneratedCount = data.items.filter(
        (item) => item.label_generated_count === 0
      ).length;

      return {
        orders: formatOrders(data.items),
        total: data.total,
        generatedCount,
        nonGeneratedCount,
      };
    },

    staleTime: 1000 * 60,
    retry: 2,
  });
};