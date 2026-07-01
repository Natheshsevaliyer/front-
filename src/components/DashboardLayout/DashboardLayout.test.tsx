import { renderHook, act } from "@testing-library/react";
import { vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import { useDashboardLayout } from "./useDashboardLayout";
import * as api from "../../Api/authApi";
import { message } from "antd";

// Mock logout API
vi.mock("../../Api/authApi");

// Mock antd message
vi.mock("antd", async () => {
  const actual: any = await vi.importActual("antd");
  return {
    ...actual,
    message: {
      success: vi.fn(),
      error: vi.fn(),
    },
  };
});

const wrapper = ({ children }: any) => (
  <MemoryRouter>{children}</MemoryRouter>
);

describe("useDashboardLayout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  // Initial render
  it("should initialize with default values", () => {
    const { result } = renderHook(() => useDashboardLayout(), { wrapper });

    expect(result.current.collapsed).toBe(false);
    expect(result.current.isMobile).toBe(window.innerWidth < 768);
    expect(result.current.user).toBe(null);
  });

  // Load user from localStorage
  it("should load user from localStorage", () => {
    localStorage.setItem(
      "user",
      JSON.stringify({ username: "Irshadh", email: "test@mail.com" })
    );

    const { result } = renderHook(() => useDashboardLayout(), { wrapper });

    expect(result.current.user).toEqual({
      name: "Irshadh",
      email: "test@mail.com",
    });
  });

  // Resize event
  it("should update isMobile on resize", () => {
    const { result } = renderHook(() => useDashboardLayout(), { wrapper });

    act(() => {
      window.innerWidth = 500;
      window.dispatchEvent(new Event("resize"));
    });

    expect(result.current.isMobile).toBe(true);
  });

  // Navigation click
  it("should update activeKey when menu clicked", async () => {
    const { result } = renderHook(() => useDashboardLayout(), { wrapper });

    await act(async () => {
      await result.current.handleMenuClick("/dashboard");
    });

    expect(result.current.activeKey).toBe("/dashboard");
  });

  // Logout success
  it("should logout successfully", async () => {
    (api.logoutApi as any).mockResolvedValue({
      data: { message: "Logged out" },
    });

    const { result } = renderHook(() => useDashboardLayout(), { wrapper });

    await act(async () => {
      await result.current.handleMenuClick("/");
    });

    expect(api.logoutApi).toHaveBeenCalled();
    expect(message.success).toHaveBeenCalledWith("Logged out");
  });

  // Logout failure
  it("should handle logout failure", async () => {
    (api.logoutApi as any).mockRejectedValue(new Error("Fail"));

    const { result } = renderHook(() => useDashboardLayout(), { wrapper });

    await act(async () => {
      await result.current.handleMenuClick("/");
    });

    expect(message.error).toHaveBeenCalledWith("Logout failed");
  });
});