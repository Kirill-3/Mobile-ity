/* eslint-env vitest */
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { describe, it, beforeEach, vi, expect } from "vitest";
import { MemoryRouter } from "react-router-dom";
import BrowseGames from "../../pages/BrowseGames";

/* ---------------------------
   MOCK useNavigate
---------------------------- */
const mockNavigate = vi.fn();

vi.mock("react-router", async () => {
  const actual = await vi.importActual("react-router");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

/* ---------------------------
   GLOBAL FETCH MOCK
---------------------------- */
beforeEach(() => {
  vi.clearAllMocks();

  global.fetch = vi.fn((url) => {
    // Accessibility options
    if (url.includes("accessibility-options")) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve([
            { id: 1, accessibility_name: "Blindness" },
            { id: 2, accessibility_name: "Motor" },
          ]),
      });
    }

    // Genres
    if (url.includes("genres")) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve([
            { id: 1, genre_name: "RPG" },
            { id: 2, genre_name: "Action" },
          ]),
      });
    }

    // Max price
    if (url.includes("max-price")) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ max_price: 100 }),
      });
    }

    // Main games fetch (default = empty)
    if (url.includes("browse-games")) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      });
    }

    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve([]),
    });
  });
});

/* ---------------------------
   UNIT TESTS
---------------------------- */

describe("BrowseGames Component – Unit Tests", () => {
  it("renders main heading", async () => {
    render(
      <MemoryRouter>
        <BrowseGames />
      </MemoryRouter>
    );

    expect(screen.getByText(/Browse Games/i)).toBeInTheDocument();
  });

  it("calls required APIs on mount", async () => {
    render(
      <MemoryRouter>
        <BrowseGames />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("accessibility-options")
      );
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("genres")
      );
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining("max-price")
      );
    });
  });

  it("shows 'No games found' when API returns empty list", async () => {
    render(
      <MemoryRouter>
        <BrowseGames />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/No games found/i)).toBeInTheDocument();
    });
  });

  it("renders games when API returns data", async () => {
    global.fetch = vi.fn((url) => {
      if (url.includes("browse-games")) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve([
              {
                id: 7,
                title: "Test Game",
                icon_url: "/media/test.png",
                accessibility_rating: 4,
              },
            ]),
        });
      }

      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      });
    });

    render(
      <MemoryRouter>
        <BrowseGames />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText("Test Game")).toBeInTheDocument();
    });
  });

  it("renders accessibility stars based on rating", async () => {
    global.fetch = vi.fn((url) => {
      if (url.includes("browse-games")) {
        return Promise.resolve({
          ok: true,
          json: () =>
            Promise.resolve([
              {
                id: 1,
                title: "Star Game",
                icon_url: "/media/star.png",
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

    render(
      <MemoryRouter>
        <BrowseGames />
      </MemoryRouter>
    );

    await waitFor(() => {
      const stars = screen.getAllByText("★");
      expect(stars.length).toBeGreaterThanOrEqual(5);
    });
  });

       
});