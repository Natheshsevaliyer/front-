import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import FetchOrders from "./FetchOrders";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { vi } from "vitest";
import * as hook from "./useFetchOrders";

//MOCK HOOK (IMPORTANT FIX)
vi.mock("./useFetchOrders");

const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  return ({ children }: any) => (
    <MemoryRouter>
      <QueryClientProvider client={queryClient}>
        {children}
      </QueryClientProvider>
    </MemoryRouter>
  );
};

describe("FetchOrders", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("display the orders", () => {
    (hook.useFetchOrders as any).mockReturnValue({
      data: {
        orders: [
          {
            key: "ORD1",
            serialNumber: 1,
            orderId: "ORD1",
            orderDate: "20/04/2026",
            campaignNumber: "CMP1",
            labelGeneratedCount: 2,
            orderState: "SHIPPED",
          },
        ],
        total: 1,
      },
      isLoading: false,
      isError: false,
      error: null,
    });

    render(<FetchOrders />, { wrapper: createWrapper() });

    expect(screen.getByText("ORD1")).toBeInTheDocument();
    expect(screen.getByText(/Orders \(1\)/)).toBeInTheDocument();
  });

  it("displays an error message when fetching orders fails", () => {
    (hook.useFetchOrders as any).mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: true,
      error: new Error("Network error"),
    });

    render(<FetchOrders />, { wrapper: createWrapper() });

    expect(screen.getByText("Failed to load orders")).toBeInTheDocument();
    expect(screen.getByText("Network error")).toBeInTheDocument();
  });
});