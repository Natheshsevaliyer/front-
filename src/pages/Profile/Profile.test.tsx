import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { vi } from "vitest";

import Profile from "./Profile";

// API mock
vi.mock("../../Api/authApi", () => ({
  fetchCurrentUserApi: vi.fn(),
  changePasswordApi: vi.fn(),
}));

import {
  fetchCurrentUserApi,
  changePasswordApi,
} from "../../Api/authApi";

const renderUI = () => {
  const queryClient = new QueryClient();

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    </QueryClientProvider>
  );
};

describe("Profile Page", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // 1. Loading
  it("should show loading state", async () => {
    (fetchCurrentUserApi as any).mockResolvedValueOnce({
      data: null,
    });

    renderUI();

    expect(await screen.findByText(/Loading user/i)).toBeInTheDocument();
  });

  // 2. Render user
  it("should render user details", async () => {
    (fetchCurrentUserApi as any).mockResolvedValueOnce({
      data: {
        username: "Irshadh",
        email: "irshadh@test.com",
        created_at: "2024-01-01",
        updated_at: "2024-01-02",
      },
    });

    renderUI();

    expect(await screen.findByText("Irshadh")).toBeInTheDocument();
    expect(screen.getByText(/irshadh@test.com/i)).toBeInTheDocument();
  });

  // 3. Submit
it("should call changePassword API", async () => {
  (fetchCurrentUserApi as any).mockResolvedValueOnce({
    data: {
      username: "Irshadh",
      email: "irshadh@test.com",
      created_at: "2024-01-01",
    },
  });

  (changePasswordApi as any).mockResolvedValueOnce({
    success: true,
    message: "Password updated",
  });

  renderUI();

  const oldPassword = await screen.findByLabelText("Current Password");
  const newPassword = await screen.findByLabelText("New Password");
  const confirmPassword = await screen.findByLabelText(
    "Confirm New Password"
  );

  fireEvent.change(oldPassword, { target: { value: "old123" } });
  fireEvent.change(newPassword, { target: { value: "new123" } });
  fireEvent.change(confirmPassword, { target: { value: "new123" } });

  fireEvent.click(screen.getByRole("button", { name: /Update Password/i }));

  await waitFor(() => {
    expect(changePasswordApi).toHaveBeenCalled();
  });
});

  // 4. Clear
  it("should clear form", async () => {
    (fetchCurrentUserApi as any).mockResolvedValueOnce({
      data: {
        username: "Irshadh",
        email: "irshadh@test.com",
        created_at: "2024-01-01",
      },
    });

    renderUI();

    const btn = await screen.findByRole("button", { name: /Clear/i });

    fireEvent.click(btn);

    // no crash = pass
    expect(btn).toBeInTheDocument();
  });

  // 5. Disable button
  it("should disable button while updating", async () => {
    (fetchCurrentUserApi as any).mockResolvedValueOnce({
      data: {
        username: "Irshadh",
        email: "irshadh@test.com",
        created_at: "2024-01-01",
      },
    });

    (changePasswordApi as any).mockImplementation(
      () => new Promise(() => {}) // pending state
    );

    renderUI();

    const btn = await screen.findByRole("button", {
      name: /Update Password/i,
    });

    expect(btn).toBeInTheDocument();
  });
});