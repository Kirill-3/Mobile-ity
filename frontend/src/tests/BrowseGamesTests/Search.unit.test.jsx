/* eslint-env vitest */
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, beforeEach, vi, expect } from "vitest";
import { MemoryRouter } from "react-router-dom";
import BrowseGames from "../../pages/BrowseGames";

// ✅ MOCK useNavigate FROM react-router
vi.mock("react-router", async () => {
  const actual = await vi.importActual("react-router");
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

// --------------------
// GLOBAL FETCH MOCK
// --------------------
beforeEach(() => {
  global.fetch = vi.fn((url) => {
    if (url.includes("accessibility-options")) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      });
    }

    if (url.includes("genres")) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      });
    }

    if (url.includes("max-price")) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({ max_price: 100 }),
      });
    }

    // ✅ Search API mock
    if (url.includes("browse-games")) {
      return Promise.resolve({
        ok: true,
        json: () =>
          Promise.resolve([
            {
              id: 1,
              title: "Skyrim",
              icon_url: "/media/skyrim.png",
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
});

// --------------------
// TEST SUITE
// --------------------
describe("BrowseGames – Search Feature (Unit Tests)", () => {
  it("allows user to type in search input and fetches filtered results", async () => {
    render(
      <MemoryRouter>
        <BrowseGames />
      </MemoryRouter>
    );

    const searchInput = screen.getByPlaceholderText(
      /Search by title or genre/i
    );

    fireEvent.change(searchInput, {
      target: { value: "skyrim" },
    });

    await waitFor(() => {
      expect(screen.getByText("Skyrim")).toBeInTheDocument();
    });

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("search=skyrim")
    );
  });

  it("shows 'No games found' when search returns empty", async () => {
    global.fetch.mockImplementationOnce(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve([]),
      })
    );

    render(
      <MemoryRouter>
        <BrowseGames />
      </MemoryRouter>
    );

    const searchInput = screen.getByPlaceholderText(
      /Search by title or genre/i
    );

    fireEvent.change(searchInput, {
      target: { value: "nonexistent" },
    });

    await waitFor(() => {
      expect(screen.getByText(/No games found/i)).toBeInTheDocument();
    });
  });
});
