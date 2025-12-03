import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import Account from "../pages/Account.jsx";

// Mock window.location.href to avoid actual navigation
delete window.location;
window.location = { href: "" };

// Mock scrollTo
window.scrollTo = vi.fn();

describe("Account Component - Unit Tests", () => {
  it("renders email and password inputs", () => {
    render(
      <MemoryRouter>
        <Account />
      </MemoryRouter>
    );

    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  it("toggles password visibility when clicking 'Show/Hide'", () => {
    render(
      <MemoryRouter>
        <Account />
      </MemoryRouter>
    );

    const passwordInput = screen.getByLabelText(/password/i);
    const toggleButton = screen.getByText(/show/i);

    // Initial type should be password
    expect(passwordInput).toHaveAttribute("type", "password");

    fireEvent.click(toggleButton);
    expect(passwordInput).toHaveAttribute("type", "text");

    fireEvent.click(toggleButton);
    expect(passwordInput).toHaveAttribute("type", "password");
  });

  it("updates input fields on user typing", () => {
    render(
      <MemoryRouter>
        <Account />
      </MemoryRouter>
    );

    const emailInput = screen.getByLabelText(/email address/i);
    const passwordInput = screen.getByLabelText(/password/i);

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "123456" } });

    expect(emailInput.value).toBe("test@example.com");
    expect(passwordInput.value).toBe("123456");
  });
});

describe("Account Component - Integration Tests", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("shows error message on failed login", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce({
      ok: false,
      text: async () => JSON.stringify({ error: "Invalid credentials" }),
    });

    render(
      <MemoryRouter>
        <Account />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "wrong@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "wrongpass" },
    });

    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() =>
      expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument()
    );
  });

  it("redirects and shows success message on successful login", async () => {
    vi.spyOn(global, "fetch").mockResolvedValueOnce({
      ok: true,
      text: async () => JSON.stringify({ user: "testuser" }),
    });

    render(
      <MemoryRouter>
        <Account />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() =>
      expect(screen.getByText(/login successful/i)).toBeInTheDocument()
    );

    expect(localStorage.getItem("user")).toBe(JSON.stringify({ user: "testuser" }));
    expect(window.location.href).toBe("/profile");
  });

  it("shows network error message if fetch fails", async () => {
    vi.spyOn(global, "fetch").mockRejectedValueOnce(new Error("Network error"));

    render(
      <MemoryRouter>
        <Account />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: "password123" },
    });

    fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

    await waitFor(() =>
      expect(screen.getByText(/network error/i)).toBeInTheDocument()
    );
  });
});
