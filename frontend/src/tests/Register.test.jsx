// src/tests/Register.test.jsx

import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import Register from "../pages/Register.jsx";

// Mock window.scrollTo to avoid errors during tests
window.scrollTo = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  document.body.innerHTML = "";
});

// Mock fetch globally
global.fetch = vi.fn();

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

  // Test 2: Show error when passwords do not match
  /*test("shows error when passwords do not match", async () => {
    const { container } = render(
        <MemoryRouter>
        <Register />
        </MemoryRouter>
    );

    fireEvent.change(container.querySelector("#password"), {
        target: { value: "Password123!" },
    });

    fireEvent.change(container.querySelector("#repassword"), {
        target: { value: "Wrong123!" },
    });

    fireEvent.click(screen.getByRole("button", { name: /create!/i }));

    // Wait for the error banner to appear using a regex that ignores punctuation
    const errorBanner = await screen.findByText(/passwords do not match/i);

    expect(errorBanner).toBeInTheDocument();
    }); */

  // Test 3: Successful registration shows success banner
  test("successful registration shows success banner", async () => {
    // Mock successful API response
    global.fetch.mockResolvedValueOnce({
      ok: true,
      text: async () => JSON.stringify({ message: "User registered" }),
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

    fireEvent.change(container.querySelector("#password"), {
      target: { value: "Password123!" },
    });

    fireEvent.change(container.querySelector("#repassword"), {
      target: { value: "Password123!" },
    });

    fireEvent.click(screen.getByRole("button", { name: /create!/i }));

    // Wait for the success banner to appear
    const successBanner = await screen.findByText((content, element) => {
      return (
        element.tagName.toLowerCase() === "div" &&
        element.classList.contains("success-banner") &&
        content.includes("Registration successful")
      );
    });

    expect(successBanner).toBeInTheDocument();
  });

  // Test 4: Toggle password visibility buttons work
  test("toggle password visibility buttons work", () => {
    const { container } = render(
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    );

    const passwordField = container.querySelector("#password");
    const toggleButtons = screen.getAllByRole("button", { name: /show/i });

    const togglePasswordBtn = toggleButtons[0];

    // Initially the password field is type "password"
    expect(passwordField.type).toBe("password");

    // Click the toggle button
    fireEvent.click(togglePasswordBtn);

    // Password field type should now be "text"
    expect(passwordField.type).toBe("text");
  });
});
