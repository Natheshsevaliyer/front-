import { render, screen, waitFor } from "@testing-library/react";
import { renderHook } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import userEvent from "@testing-library/user-event";
import { vi, describe, it, expect, beforeEach } from "vitest";
import * as api from "../../Api/authApi";
import { message } from "antd";

// MOCKS 

// Disable AntD motion warnings
vi.mock("rc-motion", () => ({
  default: ({ children }: any) => children,
}));

// Mock message + notification
vi.mock("antd", async () => {
  const actual: any = await vi.importActual("antd");
  return {
    ...actual,
    message: {
      success: vi.fn(),
      error: vi.fn(),
    },
    notification: {
      success: vi.fn(),
      error: vi.fn(),
    },
  };
});

const mockNavigate = vi.fn();

vi.mock("react-router-dom", async () => {
  const actual: any = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("../../Api/authApi");

  //HOOK TESTS

describe("useResetPassword Hook", () => {
  let useResetPassword: any;

  beforeEach(async () => {
    vi.clearAllMocks();
    useResetPassword = (await import("./useResetPassword")).useResetPassword;
  });

  it("shows error for invalid token", async () => {
    const errorSpy = vi.spyOn(message, "error");

    const { result } = renderHook(() => useResetPassword());

    await result.current.handleResetPassword(null, "123", "123");

    expect(errorSpy).toHaveBeenCalledWith("Invalid or expired reset link");
  });

  it("success flow", async () => {
    vi.spyOn(api, "resetPasswordApi").mockResolvedValue({
      message: "Success",
    });

    const successSpy = vi.spyOn(message, "success");

    const { result } = renderHook(() => useResetPassword());

    await result.current.handleResetPassword("token", "123456", "123456");

    expect(successSpy).toHaveBeenCalledWith("Success");
    expect(mockNavigate).toHaveBeenCalledWith("/");
  });

  it("error flow", async () => {
    vi.spyOn(api, "resetPasswordApi").mockRejectedValue({
      response: { data: { message: "Fail" } },
    });

    const errorSpy = vi.spyOn(message, "error");

    const { result } = renderHook(() => useResetPassword());

    await result.current.handleResetPassword("token", "123", "123");

    expect(errorSpy).toHaveBeenCalledWith("Fail");
  });
});

  //COMPONENT TESTS

describe("ResetPassword Component", () => {
  let mockFn: any;
  const user = userEvent.setup();

  beforeEach(async () => {
    vi.clearAllMocks();

    mockFn = vi.fn();

    vi.doMock("./useResetPassword", () => ({
      useResetPassword: () => ({
        handleResetPassword: mockFn,
        loading: false,
      }),
    }));
  });

  const renderUI = async () => {
    const Comp = (await import("./ResetPassword")).default;

    return render(
      <MemoryRouter initialEntries={["/reset?token=abc"]}>
        <Routes>
          <Route path="/reset" element={<Comp />} />
        </Routes>
      </MemoryRouter>
    );
  };

  it("renders reset password form", async () => {
    await renderUI();

    await waitFor(() => {
      expect(
        screen.getByPlaceholderText("New password")
      ).toBeInTheDocument();
    });
  });

  it("submits the form successfully", async () => {
    await renderUI();

    await user.type(
      screen.getByPlaceholderText("New password"),
      "123456"
    );

    await user.type(
      screen.getByPlaceholderText("Confirm password"),
      "123456"
    );

    await user.click(screen.getByRole("button", { name: /reset/i }));

    await waitFor(() => {
      expect(mockFn).toHaveBeenCalledWith("abc", "123456", "123456");
    });
  });

  it("shows validation error", async () => {
    await renderUI();

    await user.type(
      screen.getByPlaceholderText("New password"),
      "123456"
    );

    await user.type(
      screen.getByPlaceholderText("Confirm password"),
      "000000"
    );

    await user.click(screen.getByRole("button", { name: /reset/i }));

    expect(
      await screen.findByText("Passwords do not match")
    ).toBeInTheDocument();
  });
});