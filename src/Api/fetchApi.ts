// fetchOrderApi.ts
import apiClient from "./axiosConfig";
import type { OrdersResponse } from "../pages/FetchOrders/fetchOrder.type";

export const fetchOrdersApi = async (page: number, limit: number) => {
  try {
    const res = await apiClient.get<OrdersResponse>(
      "/orders/mirakl-orders-status",
      {
        params: {
          srp: "SRP",
          page,
          limit,
        },
      }
    );

    console.log("========== AXIOS RESPONSE ==========");
    console.log(res);

    console.log("========== RESPONSE DATA ==========");
    console.log(res.data);

    console.log("========== RESPONSE DATA.DATA ==========");
    console.log(res.data.data);

    return res.data.data;
  } catch (error) {
    console.error("========== API ERROR ==========");
    console.error(error);
    throw error;
  }
};