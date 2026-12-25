import { afterEach, describe, expect, test, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("frontend config/api", () => {
  test("falls back to localhost URLs in dev when env vars are unset", async () => {
    vi.stubEnv("VITE_API_URL", "");
    vi.stubEnv("VITE_DASHBOARD_URL", "");
    vi.stubEnv("VITE_API_PORT", "");
    vi.stubEnv("VITE_DASHBOARD_PORT", "");

    const { API_BASE_URL, DASHBOARD_URL } = await import("../config/api");

    expect(API_BASE_URL).toBe("http://localhost:3000");
    expect(DASHBOARD_URL).toBe("http://localhost:5174/dashboard/");
  });

  test("normalizes env URLs without scheme or with trailing slash", async () => {
    vi.stubEnv("VITE_API_URL", "https://api.example.com/");
    vi.stubEnv("VITE_DASHBOARD_URL", "trade.example.com/");

    const { API_BASE_URL, DASHBOARD_URL } = await import("../config/api");

    expect(API_BASE_URL).toBe("https://api.example.com");
    expect(DASHBOARD_URL).toBe("https://trade.example.com/dashboard/");
  });

  test("handles EC2 same-origin root and bare IPv4 values", async () => {
    const { normalizeBaseUrl } = await import("../config/api");

    expect(normalizeBaseUrl("/")).toBe("");
    expect(normalizeBaseUrl("203.0.113.10/")).toBe("http://203.0.113.10");
    expect(normalizeBaseUrl("/dashboard/")).toBe(
      `${window.location.origin}/dashboard`,
    );
  });

  test("uses custom local ports from env when URLs are unset", async () => {
    vi.stubEnv("VITE_API_URL", "");
    vi.stubEnv("VITE_DASHBOARD_URL", "");
    vi.stubEnv("VITE_API_PORT", "4000");
    vi.stubEnv("VITE_DASHBOARD_PORT", "6174");

    const { API_BASE_URL, DASHBOARD_URL } = await import("../config/api");

    expect(API_BASE_URL).toBe("http://localhost:4000");
    expect(DASHBOARD_URL).toBe("http://localhost:6174/dashboard/");
  });
});
