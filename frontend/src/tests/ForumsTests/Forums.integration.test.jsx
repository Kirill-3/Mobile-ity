import { render, screen, waitFor, act, fireEvent } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, it, expect, beforeEach, vi } from "vitest";
import Forums from "../../pages/Forums";

// ---------------------------
// Inline mock categories
// ---------------------------
const mockCategories = [
  { id: 1, name: "Game Genres", slug: "game-genres", thread_count: 5, description: "All about game genres" },
  { id: 2, name: "Random", slug: "random", thread_count: 2, description: "Miscellaneous discussions" },
];

// ---------------------------
// Mock global fetch
// ---------------------------
beforeEach(() => {
  global.fetch = vi.fn(() =>
    Promise.resolve({ json: () => Promise.resolve(mockCategories) })
  );
});

describe("Forums Component – Integration Tests", () => {
  it("renders categories and allows navigation to a category page", async () => {
    await act(async () => {
      render(
        <MemoryRouter initialEntries={["/forums"]}>
          <Routes>
            <Route path="/forums" element={<Forums />} />
            <Route path="/forums/:slug" element={<div>Category Page</div>} />
          </Routes>
        </MemoryRouter>
      );
    });

    // Check that categories are rendered
    await waitFor(() => {
      mockCategories.forEach((cat) => {
        expect(screen.getByText(cat.name)).toBeInTheDocument();
        expect(screen.getByText(cat.description)).toBeInTheDocument();
      });
    });

    // Simulate clicking a category link
    await act(async () => {
      fireEvent.click(screen.getByText("Game Genres"));
    });

    // Verify navigation worked (renders "Category Page" placeholder)
    await waitFor(() => {
      expect(screen.getByText("Category Page")).toBeInTheDocument();
    });
  });
});
