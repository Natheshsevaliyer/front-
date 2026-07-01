import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import UpdateShipment from "./UpdateShipment";
import * as api from "../../Api/updateShipmentApi";

// GLOBAL FIX (getComputedStyle warning)

beforeEach(() => {
  vi.clearAllMocks();

  Object.defineProperty(window, "getComputedStyle", {
    value: () => ({
      getPropertyValue: () => "",
    }),
  });
});

afterEach(() => {
  vi.clearAllMocks();
});

// MOCKS 

vi.mock("../../Api/updateShipmentApi", () => ({
  fetchShipmentByDateApi: vi.fn(),
  confirmShipmentApi: vi.fn(),
  fetchBatchStatusApi: vi.fn(),
}));

vi.mock("react-spinners", () => ({
  PulseLoader: () => <div data-testid="loader">Loading...</div>,
}));

vi.mock("antd", async () => {
  const actual = await vi.importActual<any>("antd");
  return {
    ...actual,
    Modal: ({ open, children }: any) =>
      open ? <div data-testid="modal">{children}</div> : null,
  };
});

// TEST DATA

const mockOrders = {
  data: {
    items: [
      {
        id: 1,
        order_id: "ORD-1",
        order_date: "2026-04-27T10:00:00Z",
        ean_code: "SKU-1",
        order_state: "NEW",
        tracking_number: "TRK-1",
        campaign_number: "CMP-1",
        shipment_confirmed: false,
      },
    ],
  },
};

// WRAPPER

const renderWithRouter = (ui: React.ReactElement) => {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
};

//TESTS 

describe("UpdateShipment", () => {
  it("renders loading state", async () => {
    (api.fetchShipmentByDateApi as any).mockReturnValue(new Promise(() => {}));

    renderWithRouter(<UpdateShipment />);

    expect(screen.getByTestId("loader")).toBeInTheDocument();
  });

  it("renders orders table", async () => {
    (api.fetchShipmentByDateApi as any).mockResolvedValue(mockOrders);

    await act(async () => {
      renderWithRouter(<UpdateShipment />);
    });

    expect(await screen.findByText("ORD-1")).toBeInTheDocument();
  });

  it("selects order and triggers shipment update", async () => {
    (api.fetchShipmentByDateApi as any).mockResolvedValue(mockOrders);

    (api.confirmShipmentApi as any).mockResolvedValue({
      data: { batch_id: "BATCH-1" },
    });

    (api.fetchBatchStatusApi as any)
      .mockResolvedValueOnce({ data: { status: "Processing" } })
      .mockResolvedValueOnce({ data: { status: "Completed" } });

    await act(async () => {
      renderWithRouter(<UpdateShipment />);
    });

    const order = await screen.findByText("ORD-1");
    expect(order).toBeInTheDocument();

    const checkboxes = screen.getAllByRole("checkbox");

    await act(async () => {
      fireEvent.click(checkboxes[1]);
    });

    const button = screen.getByRole("button", {
      name: /update shipment/i,
    });

    await act(async () => {
      fireEvent.click(button);
    });

    await waitFor(() => {
      expect(api.confirmShipmentApi).toHaveBeenCalled();
    });
  });
});