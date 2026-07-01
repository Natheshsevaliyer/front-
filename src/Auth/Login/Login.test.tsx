import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import LoginPageAntD from "./Login";

//MOCKS 

// FIXED: image mock MUST return { default: ... }
vi.mock("../../assets/logo.jpg", () => ({
  default: "logo.png",
}));

vi.mock("./login.css", () => ({}));

// Mock useLogin hook
const mockHandleLogin = vi.fn();

vi.mock("../../Auth/Login/useLogin", () => {
  return {
    useLogin: () => ({
      loading: false,
      handleLogin: mockHandleLogin,
    }),
  };
});

// TESTS

describe("LoginPageAntD", () => {
  beforeEach(() => {
    mockHandleLogin.mockClear();
  });

  it("renders login page correctly", () => {
    render(<LoginPageAntD />);

    expect(screen.getByText(/Welcome/i)).toBeInTheDocument();
    expect(screen.getByText(/Enterprise Management/i)).toBeInTheDocument();

    expect(screen.getByPlaceholderText("admin@emid.com")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("••••••••")).toBeInTheDocument();
  });

  it("submits form with valid credentials", async () => {
    render(<LoginPageAntD />);

    fireEvent.change(screen.getByPlaceholderText("admin@emid.com"), {
      target: { value: "test@example.com" },
    });

    fireEvent.change(screen.getByPlaceholderText("••••••••"), {
      target: { value: "password123" },
    });

    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(mockHandleLogin).toHaveBeenCalledWith(
        "test@example.com",
        "password123"
      );
    });
  });

  it("shows validation errors on empty submit", async () => {
    render(<LoginPageAntD />);

    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(screen.getByText("Please enter your email")).toBeInTheDocument();
      expect(
        screen.getByText("Please enter your password")
      ).toBeInTheDocument();
    });
  });

  it("does not submit invalid email", async () => {
    render(<LoginPageAntD />);

    fireEvent.change(screen.getByPlaceholderText("admin@emid.com"), {
      target: { value: "invalid-email" },
    });

    fireEvent.change(screen.getByPlaceholderText("••••••••"), {
      target: { value: "123456" },
    });

    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() => {
      expect(mockHandleLogin).not.toHaveBeenCalled();
    });
  });

  it("renders forgot password link correctly", () => {
    render(<LoginPageAntD />);

    const link = screen.getByText(/forgot password/i);
    expect(link).toBeInTheDocument();
    expect(link.closest("a")).toHaveAttribute("href", "/forget-password");
  });
});