import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
// IMPORTS 
import ForgotPassword from "./Forgotpassword";
import { forgotPasswordApi } from "../../Api/authApi";
import { message } from "antd";

// MOCKS 
const mockNavigate = vi.fn();

vi.mock("../../Api/authApi", () => ({
  forgotPasswordApi: vi.fn(),
}));

vi.mock("antd", async () => {
  const actual = await vi.importActual<any>("antd");
  return {
    ...actual,
    message: {
      success: vi.fn(),
      error: vi.fn(),
    },
  };
});

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual<any>("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});


// TEST 
describe("ForgotPassword Component + Hook", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders UI correctly", () => {
    render(
      <MemoryRouter>
        <ForgotPassword />
      </MemoryRouter>
    );

    expect(screen.getByText("Forgot Password")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("example@mail.com")).toBeInTheDocument();
  });

  it("shows validation error when email is empty", async () => {
    render(
      <MemoryRouter>
        <ForgotPassword />
      </MemoryRouter>
    );

    fireEvent.click(
      screen.getByRole("button", { name: /send reset link/i })
    );

    await waitFor(() => {
      expect(
        screen.getByText("Please enter your email")
      ).toBeInTheDocument();
    });
  });

  it("success flow: calls API, shows message and navigates", async () => {
    (forgotPasswordApi as any).mockResolvedValueOnce({
      message: "Reset link sent",
    });

    render(
      <MemoryRouter>
        <ForgotPassword />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText("example@mail.com"), {
      target: { value: "test@gmail.com" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /send reset link/i })
    );

    await waitFor(() => {
      expect(forgotPasswordApi).toHaveBeenCalledWith("test@gmail.com");
      expect(message.success).toHaveBeenCalledWith("Reset link sent");
      expect(mockNavigate).toHaveBeenCalledWith("/");
    });

     expect(message.success).toHaveBeenCalledWith("Reset link sent");
     expect(mockNavigate).toHaveBeenCalledWith("/");
  });

  it("error flow: shows API error message", async () => {
    (forgotPasswordApi as any).mockRejectedValueOnce({
      response: {
        data: { message: "User not found" },
      },
    });

    render(
      <MemoryRouter>
        <ForgotPassword />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByPlaceholderText("example@mail.com"), {
      target: { value: "wrong@gmail.com" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: /send reset link/i })
    );

    await waitFor(() => {
      expect(message.error).toHaveBeenCalledWith("User not found");
    });
  });
});