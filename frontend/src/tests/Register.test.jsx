// src/tests/Register.test.jsx

import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import Register from "../pages/Register.jsx";

// Mock window.scrollTo
window.scrollTo = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  document.body.innerHTML = "";
});

// Mock fetch globally
global.fetch = vi.fn();

// Mock window.location
delete window.location;
window.location = { href: "" };

describe("Register Page", () => {
  // Test 1: Ensure all form fields render correctly
  test("renders all form fields", () => {
    const { container } = render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();

    expect(container.querySelector("#password")).toBeInTheDocument();
    expect(container.querySelector("#repassword")).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /create!/i })
    ).toBeInTheDocument();
  });

  
  // Test 2: Successful registration shows success banner
  test("successful registration shows success banner", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      text: async () =>
        JSON.stringify({ message: "User registered successfully" }),
    });

    const { container } = render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: "testuser" },
    });

    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "Password123!" },
    });
    fireEvent.change(screen.getByLabelText(/re-enter password/i), {
      target: { value: "Password123!" },
    });

    fireEvent.click(screen.getByRole("button", { name: /create!/i }));

    const successBanner = await screen.findByText(/registration successful/i);

    expect(successBanner).toBeInTheDocument();
  });

  // Test 3: Toggle password visibility buttons work
  test("toggle password visibility buttons work", () => {
    const { container } = render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    const passwordField = container.querySelector("#password");

    const toggleButtons = screen.getAllByRole("button", { name: /show/i });
    const togglePasswordBtn = toggleButtons[0];

    expect(passwordField.type).toBe("password");

    fireEvent.click(togglePasswordBtn);

    expect(passwordField.type).toBe("text");
  });



  // Test 4: API returns error
  test("shows error when API returns error", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      text: async () => JSON.stringify({ error: "Email already exists" }),
    });

    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "exists@test.com" },
    });
    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: "user" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "Password123!" },
    });
    fireEvent.change(screen.getByLabelText(/re-enter password/i), {
      target: { value: "Password123!" },
    });

    fireEvent.click(screen.getByRole("button", { name: /create!/i }));

    const errorBanner = await screen.findByText(/email already exists/i);

    expect(errorBanner).toBeInTheDocument();
  });

  // Test 5: API returns invalid JSON
  test("handles invalid JSON response gracefully", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      text: async () => "{INVALID_JSON",
    });

    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: "testuser" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "Password123!" },
    });
    fireEvent.change(screen.getByLabelText(/re-enter password/i), {
      target: { value: "Password123!" },
    });

    fireEvent.click(screen.getByRole("button", { name: /create!/i }));

    const errorBanner = await screen.findByText(/registration failed/i);

    expect(errorBanner).toBeInTheDocument();
  });

  // Test 6: Network exception
  test("handles network errors", async () => {
    global.fetch.mockRejectedValueOnce(new Error("Network down"));

    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    fireEvent.change(screen.getByLabelText(/email address/i), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/username/i), {
      target: { value: "testuser" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "Password123!" },
    });
    fireEvent.change(screen.getByLabelText(/re-enter password/i), {
      target: { value: "Password123!" },
    });

    fireEvent.click(screen.getByRole("button", { name: /create!/i }));

    const errorBanner = await screen.findByText(/network down/i);

    expect(errorBanner).toBeInTheDocument();
  });

  // Test 7: Toggle second password field visibility
  test("toggles re-password visibility", () => {
    const { container } = render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    const rePasswordField = container.querySelector("#repassword");

    const toggleButtons = screen.getAllByRole("button", { name: /show/i });
    const toggleRePasswordBtn = toggleButtons[1];

    expect(rePasswordField.type).toBe("password");

    fireEvent.click(toggleRePasswordBtn);

    expect(rePasswordField.type).toBe("text");
  });

  // Test 8: Click login link triggers redirect
  test("clicking Log in! updates window.location.href", () => {
    render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    fireEvent.click(screen.getByText(/log in!/i));

    expect(window.location.href).toBe("/account");
  });
});
