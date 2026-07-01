import { render, screen, fireEvent } from "@testing-library/react";
import { vi } from "vitest";
import { MemoryRouter } from "react-router-dom";

import Dashboard from "./Dashboard";
import useDashboardHooks from "./useDashboard";

vi.mock("./useDashboard");

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual: any = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const renderUI = () =>
  render(
    <MemoryRouter>
      <Dashboard />
    </MemoryRouter>
  );

describe("Dashboard Page", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  // Loading
  it("renders loader when loading", () => {
    (useDashboardHooks as any).mockReturnValue({
      isLoading: true,
      error: null,
    });

    const { container } = renderUI();
    expect(container.querySelector("span")).toBeInTheDocument();
  });

  //  Error
  it("renders error message", () => {
    (useDashboardHooks as any).mockReturnValue({
      isLoading: false,
      error: "error",
    });

    renderUI();

    expect(
      screen.getByText("Failed to load dashboard")
    ).toBeInTheDocument();
  });

  // Data render (FIXED)
  it("renders stats and greeting", () => {
    (useDashboardHooks as any).mockReturnValue({
      isLoading: false,
      error: null,
      data: {
        stats: {
          total_labels: 10,
          total_tracking: 20,
          total_shipments: 30,
          today_labels: 5,
          today_tracking: 6,
          today_shipments: 7,
        },
        user: {
          greeting: "Hello Admin",
        },
      },
      chartData: [],
      trackingData: [],
      shipmentData: [],
    });

    renderUI();

    //safer checks (no duplicate issue)
    expect(screen.getByText("Hello Admin")).toBeInTheDocument();

    expect(screen.getByText("Total Labels")).toBeInTheDocument();
    expect(screen.getByText("10")).toBeInTheDocument();

    expect(screen.getByText("Total Tracking")).toBeInTheDocument();
    expect(screen.getByText("20")).toBeInTheDocument();

    expect(screen.getByText("Total Shipments")).toBeInTheDocument();
    expect(screen.getByText("30")).toBeInTheDocument();
  });

  // Navigation (FIXED)
  it("navigates when clicking quick action", () => {
  (useDashboardHooks as any).mockReturnValue({
    isLoading: false,
    error: null,
    data: {
      stats: {},
      user: {},
    },
    chartData: [],
    trackingData: [],
    shipmentData: [],
  });

  renderUI();

  // exact quick action text (strong tag inside card)
  const text = screen.getAllByText("Generate Labels")[0];

  // get its clickable parent card
  const card = text.closest(".ant-card");

  if (card) {
    fireEvent.click(card);
  }

  expect(mockNavigate).toHaveBeenCalledWith("/generate-label");
});
});