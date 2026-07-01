import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useGenerateLabel } from "./useGenerateLabel";
import * as api from "../../Api/GenerateApi";

//  MOCKS 
vi.mock("../../Api/GenerateApi", () => ({
  generateLabelsApi: vi.fn(),
}));

vi.mock("../../Api/axiosConfig", () => ({
  default: {
    get: vi.fn(),
  },
}));

globalThis.fetch = vi.fn() as any;

//TEST 
describe("useGenerateLabel", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return initial state correctly", () => {
    const { result } = renderHook(() => useGenerateLabel());

    expect(result.current.orderCount).toBeNull();
    expect(result.current.orderStatesFilter).toEqual(["SHIPPED"]);
    expect(result.current.isGeneratingLabel).toBe(false);
    expect(result.current.isCompleted).toBe(false);
  });

  // VALIDATION TESTS 

  it("validates missing count in count mode", async () => {
    const { result } = renderHook(() => useGenerateLabel());

    await act(async () => {
      result.current.setMode("count");
    });

    await act(async () => {
      await result.current.generateLabels();
    });

    expect(result.current.error).toBe("Please enter valid order count");
  });

  it("validates missing dates in date mode", async () => {
    const { result } = renderHook(() => useGenerateLabel());

    await act(async () => {
      result.current.setMode("date");
    });

    await act(async () => {
      await result.current.generateLabels();
    });

    expect(result.current.error).toBe("Please select start and end date");
  });

  it("validates missing order id in orders mode", async () => {
    const { result } = renderHook(() => useGenerateLabel());

    await act(async () => {
      result.current.setMode("orders");
    });

    await act(async () => {
      await result.current.generateLabels();
    });

    expect(result.current.error).toBe("Please enter valid order ID");
  });

  //API SUCCESS 

  it("should call API successfully and start SSE flow", async () => {
    (api.generateLabelsApi as any).mockResolvedValue({
      success: true,
      data: {
        process_id: 123,
        total_orders: 10,
      },
    });

    (globalThis.fetch as any).mockResolvedValue({
      ok: true,
      body: {
        getReader: () => ({
          read: async () => ({ done: true }),
        }),
      },
    });

    const { result } = renderHook(() => useGenerateLabel());

    await act(async () => {
      result.current.setMode("count");
      result.current.setOrderCount(5);
    });

    await act(async () => {
      await result.current.generateLabels();
    });

    expect(api.generateLabelsApi).toHaveBeenCalled();
  });

  // API FAILURE

  it("should handle API failure properly", async () => {
    (api.generateLabelsApi as any).mockResolvedValue({
      success: false,
      message: "Backend error",
      data: {},
    });

    const { result } = renderHook(() => useGenerateLabel());

    await act(async () => {
      result.current.setMode("count");
      result.current.setOrderCount(5);
    });

    await act(async () => {
      await result.current.generateLabels();
    });

    expect(result.current.error).toBe("Backend error");
    expect(result.current.isProcessing).toBe(false);
    expect(result.current.isGeneratingLabel).toBe(false);
  });

  // ================= DOWNLOAD =================

  it("should handle downloadFile safely", async () => {
    const axios = await import("../../Api/axiosConfig");

    (axios.default.get as any).mockResolvedValue({
      data: new Blob(["test"]),
    });

    const { result } = renderHook(() => useGenerateLabel());

    await act(async () => {
      const res = await result.current.downloadFile("/api/test.pdf", false);
      expect(res).toBe(true);
    });
  });

  // ================= RESET =================

  it("should reset result state properly", () => {
    const { result } = renderHook(() => useGenerateLabel());

    act(() => {
      result.current.resetResult();
    });

    expect(result.current.printedCount).toBe(0);
    expect(result.current.failedCount).toBe(0);
    expect(result.current.isCompleted).toBe(false);
  });
});