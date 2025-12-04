// src/tests/ThreadsTests/Threads.unit.test.jsx
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, it, expect, beforeEach, vi } from "vitest";
import Threads from "../../pages/Threads";

// Mock localStorage
beforeEach(() => {
  vi.spyOn(Storage.prototype, "getItem").mockReturnValue(null);
});

// Default mock data
const mockCategory = {
  name: "Game Genres",
  description: "Discussion about game genres",
};

const mockThreads = [
  {
    id: 1,
    title: "Best RPG Games",
    slug: "best-rpg-games",
    description: "Share your favs",
    created_by: "User1",
    last_post_at: new Date().toISOString(),
  },
];

beforeEach(() => {
  global.fetch = vi.fn((url) => {
    if (url.includes("categories"))
      return Promise.resolve({ ok: true, json: () => Promise.resolve(mockCategory) });

    return Promise.resolve({ ok: true, json: () => Promise.resolve(mockThreads) });
  });
});

function renderWithRouter(slug = "game-genres") {
  return render(
    <MemoryRouter initialEntries={[`/forums/${slug}`]}>
      <Routes>
        <Route path="/forums/:categorySlug" element={<Threads />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("Threads Component – Unit Tests", () => {

  it("shows loading state initially", async () => {
    renderWithRouter();

    await waitFor(() => {
      expect(screen.getByText(/Loading threads/i)).toBeInTheDocument();
    });
  });

  it("shows error state if fetch fails", async () => {
    global.fetch = vi.fn(() => Promise.reject(new Error("Network Error")));

    renderWithRouter();

    await waitFor(() =>
      expect(screen.getByText(/Error/i)).toBeInTheDocument()
    );
  });

  it("renders category name and description", async () => {
    renderWithRouter();

    await waitFor(() => {
      expect(screen.getByText(mockCategory.name)).toBeInTheDocument();
      expect(screen.getByText(mockCategory.description)).toBeInTheDocument();
    });
  });

  it("renders list of threads", async () => {
    renderWithRouter();

    await waitFor(() => {
      expect(screen.getByText("Best RPG Games")).toBeInTheDocument();
    });
  });

  it("shows 'no threads' message when empty", async () => {
    global.fetch = vi.fn((url) => {
      if (url.includes("categories"))
        return Promise.resolve({ ok: true, json: () => Promise.resolve(mockCategory) });

      return Promise.resolve({ ok: true, json: () => Promise.resolve([]) });
    });

    renderWithRouter();

    await waitFor(() =>
      expect(screen.getByText(/No threads yet/i)).toBeInTheDocument()
    );
  });

  it("opens login modal when clicking New Thread while logged out", async () => {
    renderWithRouter();

    await waitFor(() => screen.getByText(mockCategory.name));

    const btn = screen.getByRole("button", { name: /new thread/i });
    fireEvent.click(btn);

    expect(screen.getByText(/sign in required/i)).toBeInTheDocument();
  });

  it("opens create-thread modal when user is logged in", async () => {
    Storage.prototype.getItem = vi.fn(() =>
      JSON.stringify({ user: { id: 123 } })
    );

    renderWithRouter();

    await waitFor(() => screen.getByText(mockCategory.name));

    fireEvent.click(screen.getByRole("button", { name: /new thread/i }));

    expect(screen.getByText(/Create New Thread/i)).toBeInTheDocument();
  });

  it("submits a new thread via POST", async () => {
    Storage.prototype.getItem = vi.fn(() =>
      JSON.stringify({ user: { id: 123 } })
    );

    const mockPostedThread = {
      id: 5,
      title: "New Thread",
      slug: "new-thread",
      description: "",
      created_by: "User1",
      last_post_at: new Date().toISOString(),
    };

    global.fetch = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(mockCategory) })
      .mockResolvedValueOnce({ ok: true, json: () => Promise.resolve(mockThreads) })
      .mockResolvedValueOnce({ json: () => Promise.resolve(mockPostedThread) });

    renderWithRouter();

    await waitFor(() => screen.getByText(mockCategory.name));

    fireEvent.click(screen.getByRole("button", { name: /new thread/i }));

    fireEvent.change(screen.getByPlaceholderText("Thread title"), {
      target: { value: "New Thread" },
    });

    fireEvent.click(screen.getByText("Save"));

    await waitFor(() =>
      expect(screen.getByText("New Thread")).toBeInTheDocument()
    );
  });
});
