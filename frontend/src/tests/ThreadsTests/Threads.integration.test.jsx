// src/tests/ThreadsTests/Threads.integration.test.jsx
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { describe, it, expect, beforeEach, vi } from "vitest";

import Threads from "../../pages/Threads";

// Fake thread page for navigation testing
function FakeThreadPage() {
  return <div data-testid="thread-page">Thread Page Loaded</div>;
}

const mockCategory = {
  name: "Game Genres",
  description: "Discussion about game genres",
};

const mockThreads = [
  {
    id: 1,
    title: "Best RPG Games",
    slug: "best-rpg-games",
    description: "Discuss RPGs",
    created_by: "User1",
    last_post_at: new Date().toISOString(),
  },
  {
    id: 2,
    title: "Top FPS Games",
    slug: "top-fps-games",
    description: "Share FPS games",
    created_by: "User2",
    last_post_at: new Date().toISOString(),
  },
];

beforeEach(() => {
  // Logged OUT by default
  vi.spyOn(Storage.prototype, "getItem").mockReturnValue(null);

  // Mock fetch for category and threads
  global.fetch = vi.fn((url) => {
    if (url.includes("categories"))
      return Promise.resolve({ ok: true, json: () => Promise.resolve(mockCategory) });

    if (url.includes("threads"))
      return Promise.resolve({ ok: true, json: () => Promise.resolve(mockThreads) });

    return Promise.reject(new Error("Unknown API call"));
  });
});

// Utility to render Routes
function renderPage() {
  return render(
    <MemoryRouter initialEntries={["/forums/game-genres"]}>
      <Routes>
        <Route path="/forums/:categorySlug" element={<Threads />} />
        <Route
          path="/forums/game-genres/:threadSlug"
          element={<FakeThreadPage />}
        />
      </Routes>
    </MemoryRouter>
  );
}

describe("Threads Component – Integration Tests", () => {
  it("loads category and threads and displays them", async () => {
    renderPage();

    // Category data
    await waitFor(() => {
      expect(screen.getByText("Game Genres")).toBeInTheDocument();
      expect(screen.getByText("Discussion about game genres")).toBeInTheDocument();
    });

    // Thread list
    expect(screen.getByText("Best RPG Games")).toBeInTheDocument();
    expect(screen.getByText("Top FPS Games")).toBeInTheDocument();
  });

  it("navigates to a thread page when clicked", async () => {
    renderPage();

    await waitFor(() => screen.getByText("Best RPG Games"));

    const threadLink = screen.getByText("Best RPG Games").closest("a");

    fireEvent.click(threadLink);

    expect(screen.getByTestId("thread-page")).toBeInTheDocument();
  });

  it("opens login modal when clicking New Thread while logged out", async () => {
    renderPage();

    await waitFor(() => screen.getByText("Game Genres"));

    fireEvent.click(screen.getByRole("button", { name: /new thread/i }));

    expect(screen.getByText(/sign in required/i)).toBeInTheDocument();
  });

  it("allows creating a thread when user is logged in", async () => {
    // Mock login
    Storage.prototype.getItem = vi.fn(() =>
      JSON.stringify({ user: { id: 99 } })
    );

    // Mock fetch for creation
    const mockNewThread = {
      id: 999,
      title: "Created Thread",
      slug: "created-thread",
      created_by: "User99",
      description: "",
      last_post_at: new Date().toISOString(),
    };

    global.fetch = vi
      .fn()
      // Category fetch
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockCategory),
      })
      // Threads fetch
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockThreads),
      })
      // Thread POST response
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockNewThread),
      });

    renderPage();

    await waitFor(() => screen.getByText("Game Genres"));

    fireEvent.click(screen.getByRole("button", { name: /new thread/i }));

    // Type new title
    fireEvent.change(screen.getByPlaceholderText("Thread title"), {
      target: { value: "Created Thread" },
    });

    fireEvent.click(screen.getByText("Save"));

    await waitFor(() => {
      expect(screen.getByText("Created Thread")).toBeInTheDocument();
    });
  });
});
