import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import {
  getAuthCookieOptions,
  getClearAuthCookieOptions,
} from "../utils/authCookieOptions.js";

const originalNodeEnv = process.env.NODE_ENV;

afterEach(() => {
  if (originalNodeEnv === undefined) {
    delete process.env.NODE_ENV;
  } else {
    process.env.NODE_ENV = originalNodeEnv;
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
});
