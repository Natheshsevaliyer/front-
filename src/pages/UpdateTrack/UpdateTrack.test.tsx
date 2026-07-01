import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import { MemoryRouter } from "react-router-dom";

import UpdateTracking from "./UpdateTrack";
import * as hook from "./useUpdateTrack";

// MOCKS

// Layout (avoid extra DOM noise)
vi.mock("../../components/DashboardLayout/DashboardLayout", () => ({
  default: ({ children }: any) => <div>{children}</div>,
}));

// FIX: Mock loader properly
vi.mock("react-spinners", () => ({
  PulseLoader: () => <div data-testid="loader">Loading...</div>,
}));

// Mock hook
vi.mock("./useUpdateTrack");

// RENDER FUNCTION
const renderUI = () => {
  return render(
    <MemoryRouter>
      <UpdateTracking />
    </MemoryRouter>
  );
};

// TESTS
describe("UpdateTracking Page", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  test("shows loader when loading", () => {
    (hook.useUpdateTrack as any).mockReturnValue({
      orders: [],
      loading: true,
      error: null,
      selectedKeys: [],
      setSelectedKeys: vi.fn(),
      handleBulkUpdate: vi.fn(),
      isUpdating: false,
      showSuccessModal: false,
      setShowSuccessModal: vi.fn(),
      progress: 0,
      refetch: vi.fn(),
    });

    renderUI();

    expect(screen.getByTestId("loader")).toBeInTheDocument();
  });

  test("shows error state", () => {
    (hook.useUpdateTrack as any).mockReturnValue({
      orders: [],
      loading: false,
      error: "Failed to fetch orders",
      selectedKeys: [],
      setSelectedKeys: vi.fn(),
      handleBulkUpdate: vi.fn(),
      isUpdating: false,
      showSuccessModal: false,
      setShowSuccessModal: vi.fn(),
      progress: 0,
      refetch: vi.fn(),
    });

    renderUI();

    expect(screen.getByText("Failed to fetch orders")).toBeInTheDocument();
  });

  test("shows empty state", () => {
    (hook.useUpdateTrack as any).mockReturnValue({
      orders: [],
      loading: false,
      error: null,
      selectedKeys: [],
      setSelectedKeys: vi.fn(),
      handleBulkUpdate: vi.fn(),
      isUpdating: false,
      showSuccessModal: false,
      setShowSuccessModal: vi.fn(),
      progress: 0,
      refetch: vi.fn(),
    });

    renderUI();

    expect(
      screen.getByText("No tracking orders found")
    ).toBeInTheDocument();
  });

  test("renders table with data", () => {
    (hook.useUpdateTrack as any).mockReturnValue({
      orders: [
        {
          key: "1",
          serialNumber: 1,
          orderId: "ORD1",
          orderDate: "2024-01-01",
          trackingNumber: 123,
          campaignNumber: 456,
          orderState: "SHIPPED",
          labelStatus: "GENERATED",
          process_id: 1,
          status: "pending",
        },
      ],
      loading: false,
      error: null,
      selectedKeys: [],
      setSelectedKeys: vi.fn(),
      handleBulkUpdate: vi.fn(),
      isUpdating: false,
      showSuccessModal: false,
      setShowSuccessModal: vi.fn(),
      progress: 0,
      refetch: vi.fn(),
    });

    renderUI();

    expect(screen.getByText("ORD1")).toBeInTheDocument();
    expect(screen.getByText("SHIPPED")).toBeInTheDocument();
  });

  test("enables checkbox selection", () => {
    const setSelectedKeys = vi.fn();

    (hook.useUpdateTrack as any).mockReturnValue({
      orders: [
        {
          key: "1",
          serialNumber: 1,
          orderId: "ORD1",
          orderDate: "2024-01-01",
          trackingNumber: 123,
          campaignNumber: 456,
          orderState: "SHIPPED",
          labelStatus: "GENERATED",
          process_id: 1,
          status: "pending",
        },
      ],
      loading: false,
      error: null,
      selectedKeys: [],
      setSelectedKeys,
      handleBulkUpdate: vi.fn(),
      isUpdating: false,
      showSuccessModal: false,
      setShowSuccessModal: vi.fn(),
      progress: 0,
      refetch: vi.fn(),
    });

    renderUI();

    const checkbox = screen.getAllByRole("checkbox")[1];
    fireEvent.click(checkbox);

    expect(setSelectedKeys).toHaveBeenCalled();
  });

  test("calls bulk update on button click", () => {
    const handleBulkUpdate = vi.fn();

    (hook.useUpdateTrack as any).mockReturnValue({
      orders: [
        {
          key: "1",
          serialNumber: 1,
          orderId: "ORD1",
          orderDate: "2024-01-01",
          trackingNumber: 123,
          campaignNumber: 456,
          orderState: "SHIPPED",
          labelStatus: "GENERATED",
          process_id: 1,
          status: "pending",
        },
      ],
      loading: false,
      error: null,
      selectedKeys: ["1"],
      setSelectedKeys: vi.fn(),
      handleBulkUpdate,
      isUpdating: false,
      showSuccessModal: false,
      setShowSuccessModal: vi.fn(),
      progress: 0,
      refetch: vi.fn(),
    });

    renderUI();

    const btn = screen.getByText("Update Track");
    fireEvent.click(btn);

    expect(handleBulkUpdate).toHaveBeenCalledWith(["1"]);
  });

  test("shows modal when update completes", () => {
    (hook.useUpdateTrack as any).mockReturnValue({
      orders: [],
      loading: false,
      error: null,
      selectedKeys: [],
      setSelectedKeys: vi.fn(),
      handleBulkUpdate: vi.fn(),
      isUpdating: false,
      showSuccessModal: true,
      setShowSuccessModal: vi.fn(),
      progress: 100,
      refetch: vi.fn(),
    });

    renderUI();

    expect(
      screen.getByText("Tracking Updated Successfully")
    ).toBeInTheDocument();
  });
});