import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import {
  getAuthCookieOptions,
  getClearAuthCookieOptions,
} from "../utils/authCookieOptions.js";

const originalNodeEnv = process.env.NODE_ENV;
const originalCookieSecure = process.env.COOKIE_SECURE;
const originalCookieSameSite = process.env.COOKIE_SAMESITE;
const originalCookieDomain = process.env.COOKIE_DOMAIN;

afterEach(() => {
  if (originalNodeEnv === undefined) {
    delete process.env.NODE_ENV;
  } else {
    process.env.NODE_ENV = originalNodeEnv;
  }

  for (const [key, original] of [
    ["COOKIE_SECURE", originalCookieSecure],
    ["COOKIE_SAMESITE", originalCookieSameSite],
    ["COOKIE_DOMAIN", originalCookieDomain],
  ]) {
    if (original === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = original;
    }
  }
});

describe("auth cookie options", () => {
  it("uses secure cross-site cookies in production", () => {
    process.env.NODE_ENV = "production";

    assert.deepEqual(getAuthCookieOptions(), {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 24 * 60 * 60 * 1000,
    });
    assert.deepEqual(getClearAuthCookieOptions(), {
      httpOnly: true,
      secure: true,
      sameSite: "none",
    });
  });

  it("uses same-site cookies for local development", () => {
    process.env.NODE_ENV = "development";

    assert.deepEqual(getAuthCookieOptions(), {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000,
    });
  });

  it("supports optional env overrides for custom domains or plain HTTP testing", () => {
    process.env.NODE_ENV = "production";
    process.env.COOKIE_SECURE = "false";
    process.env.COOKIE_SAMESITE = "lax";
    process.env.COOKIE_DOMAIN = ".example.com";

    assert.deepEqual(getAuthCookieOptions(), {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
      domain: ".example.com",
      maxAge: 24 * 60 * 60 * 1000,
    });
  });
});
