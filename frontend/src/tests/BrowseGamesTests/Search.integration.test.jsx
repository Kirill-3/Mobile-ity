/* eslint-env vitest */
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, beforeEach, vi, expect } from "vitest";
import { MemoryRouter } from "react-router-dom";
import BrowseGames from "../../pages/BrowseGames";

// ✅ Mock useNavigate
vi.mock("react-router", async () => {
  const actual = await vi.importActual("react-router");
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

// --------------------
// FULL API MOCK (INTEGRATION LEVEL)
// --------------------
beforeEach(() => {
  vi.clearAllMocks();

  global.fetch = vi.fn((url) => {
    // Accessibility
    if (url.includes("accessibility-options")) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([{ id: 1, accessibility_name: "Blindness" }]),
      });
    }

    // Genres
    if (url.includes("genres")) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([{ id: 1, genre_name: "RPG" }]),
      });
    }

    // Max price
    if (url.includes("max-price")) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ max_price: 100 }),
      });
    }

    // ✅ MAIN SEARCH API
    if (url.includes("browse-games")) {
      // Empty search
      if (url.includes("search=") && url.includes("nothing")) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve([]),
        });
      }

      // Valid search
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve([
            {
              id: 10,
              title: "Cyberpunk",
              icon_url: "/media/cyber.png",
              accessibility_rating: 5,
            },
          ]),
      });
    }

    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve([]),
    });
  });
});

// --------------------
// INTEGRATION TESTS
// --------------------
describe("BrowseGames – Search Feature (Integration Tests)", () => {
  it("fetches and displays games when user searches", async () => {
    render(
      <MemoryRouter>
        <BrowseGames />
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText(/search by title or genre/i);

    fireEvent.change(input, {
      target: { value: "cyber" },
    });

    // ✅ Wait for debounce + fetch
    await waitFor(() => {
      expect(screen.getByText("Cyberpunk")).toBeInTheDocument();
    });

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("search=cyber")
    );
  });

  it("shows 'No games found' when API returns empty results", async () => {
    render(
      <MemoryRouter>
        <BrowseGames />
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText(/search by title or genre/i);

    fireEvent.change(input, {
      target: { value: "nothing" },
    });

    await waitFor(() => {
      expect(screen.getByText(/No games found/i)).toBeInTheDocument();
    });
  });

  it("updates results when user changes search term", async () => {
    render(
      <MemoryRouter>
        <BrowseGames />
      </MemoryRouter>
    );

    const input = screen.getByPlaceholderText(/search by title or genre/i);

    // First search
    fireEvent.change(input, {
      target: { value: "cyber" },
    });

    await waitFor(() => {
      expect(screen.getByText("Cyberpunk")).toBeInTheDocument();
    });

    // Second search (no result)
    fireEvent.change(input, {
      target: { value: "nothing" },
    });

    await waitFor(() => {
      expect(screen.getByText(/No games found/i)).toBeInTheDocument();
    });
  });
});
