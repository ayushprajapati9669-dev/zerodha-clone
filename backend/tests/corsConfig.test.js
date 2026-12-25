import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildAllowedOrigins,
  createCorsOptions,
  normalizeOrigin,
} from "../utils/corsConfig.js";

describe("corsConfig", () => {
  describe("normalizeOrigin", () => {
    it("strips trailing slashes and paths from full URLs", () => {
      assert.equal(
        normalizeOrigin("https://zerodha-frontend.vercel.app/"),
        "https://zerodha-frontend.vercel.app",
      );
      assert.equal(
        normalizeOrigin("  https://zerodha-dashboard.vercel.app/dashboard/  "),
        "https://zerodha-dashboard.vercel.app",
      );
    });

    it("adds https:// to bare production hosts and http:// to localhost hosts", () => {
      assert.equal(
        normalizeOrigin("zerodha-frontend.vercel.app"),
        "https://zerodha-frontend.vercel.app",
      );
      assert.equal(
        normalizeOrigin("localhost:5173/"),
        "http://localhost:5173",
      );
    });

    it("returns empty string for empty or non-string values", () => {
      assert.equal(normalizeOrigin(""), "");
      assert.equal(normalizeOrigin("   "), "");
      assert.equal(normalizeOrigin(null), "");
    });
  });

  describe("buildAllowedOrigins", () => {
    it("falls back to default localhost ports 5173 and 5174 when env vars are unset", () => {
      const origins = buildAllowedOrigins({});
      assert.deepEqual(origins, [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
      ]);
    });

    it("uses FRONTEND_PORT and DASHBOARD_PORT overrides for localhost fallbacks", () => {
      const origins = buildAllowedOrigins({
        FRONTEND_PORT: "4173",
        DASHBOARD_PORT: "4174",
      });
      assert.deepEqual(origins, [
        "http://localhost:4173",
        "http://127.0.0.1:4173",
        "http://localhost:4174",
        "http://127.0.0.1:4174",
      ]);
    });

    it("normalizes and deduplicates CLIENT_URLS, FRONTEND_URL, and DASHBOARD_URL", () => {
      const corsOptions = createCorsOptions({
        FRONTEND_URL: "https://my-frontend.vercel.app/",
        DASHBOARD_URL: "https://my-dashboard.vercel.app/",
        CLIENT_URLS:
          "https://my-frontend.vercel.app, https://custom.example.com/app/ ",
      });

      assert.equal(corsOptions.credentials, true);
      assert.ok(corsOptions.origin.includes("https://my-frontend.vercel.app"));
      assert.ok(corsOptions.origin.includes("https://my-dashboard.vercel.app"));
      assert.ok(corsOptions.origin.includes("https://custom.example.com"));
      assert.equal(
        corsOptions.origin.filter(
          (o) => o === "https://my-frontend.vercel.app",
        ).length,
        1,
      );
    });
  });
});
