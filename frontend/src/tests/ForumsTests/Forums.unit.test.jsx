import { render, screen, waitFor, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect, beforeEach, vi } from "vitest";
import Forums from "../../pages/Forums"; // make sure this path is correct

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

describe("Forums Component – Unit Tests", () => {
  it("renders the main title and description", async () => {
    await act(async () => {
      render(
        <MemoryRouter>
          <Forums />
        </MemoryRouter>
      );
    });

    expect(screen.getByText(/Welcome to Forums/i)).toBeInTheDocument();
    expect(screen.getByText(/Explore discussions about accessibility, game genres, individual games/i)).toBeInTheDocument();
  });

  it("calls fetch to get categories", async () => {
    await act(async () => {
      render(
        <MemoryRouter>
          <Forums />
        </MemoryRouter>
      );
    });

    expect(fetch).toHaveBeenCalledWith("http://127.0.0.1:8000/api/forums/categories/");
  });

  it("renders all category names, thread counts, and descriptions", async () => {
    await act(async () => {
      render(
        <MemoryRouter>
          <Forums />
        </MemoryRouter>
      );
    });

    await waitFor(() => {
      mockCategories.forEach((cat) => {
        expect(screen.getByText(cat.name)).toBeInTheDocument();
        expect(screen.getByText(`${cat.thread_count} Threads`)).toBeInTheDocument();
        expect(screen.getByText(cat.description)).toBeInTheDocument();
      });
    });
  });

  it("renders category emojis correctly", async () => {
    await act(async () => {
      render(
        <MemoryRouter>
          <Forums />
        </MemoryRouter>
      );
    });

    await waitFor(() => {
      expect(screen.getByText("🎮")).toBeInTheDocument();
      expect(screen.getByText("💬")).toBeInTheDocument();
    });
  });

  it("renders link URLs correctly for categories", async () => {
    await act(async () => {
      render(
        <MemoryRouter>
          <Forums />
        </MemoryRouter>
      );
    });

    await waitFor(() => {
      mockCategories.forEach((cat) => {
        const link = screen.getByText(cat.name).closest("a");
        expect(link).toHaveAttribute("href", `/forums/${cat.slug}`);
      });
    });
  });

  it("renders fallback emoji 📌 for unknown category slugs", async () => {
    const unknownCategory = [{ id: 3, name: "Custom", slug: "custom-slug", thread_count: 1, description: "Custom category" }];
    global.fetch = vi.fn(() => Promise.resolve({ json: () => Promise.resolve(unknownCategory) }));

    await act(async () => {
      render(
        <MemoryRouter>
          <Forums />
        </MemoryRouter>
      );
    });

    await waitFor(() => {
      expect(screen.getByText("📌")).toBeInTheDocument();
      expect(screen.getByText("Custom")).toBeInTheDocument();
    });
  });

  it("renders correctly when no categories are returned", async () => {
    global.fetch = vi.fn(() => Promise.resolve({ json: () => Promise.resolve([]) }));

    await act(async () => {
      render(
        <MemoryRouter>
          <Forums />
        </MemoryRouter>
      );
    });

    await waitFor(() => {
      expect(screen.queryAllByRole("link")).toHaveLength(0);
      expect(screen.getByText(/Welcome to Forums/i)).toBeInTheDocument();
      expect(screen.getByText(/Forum Categories/i)).toBeInTheDocument();
    });
  });
});
