const parseBooleanEnv = (value) => {
  if (typeof value !== "string") return undefined;
  const normalized = value.trim().toLowerCase();
  if (normalized === "true") return true;
  if (normalized === "false") return false;
  return undefined;
};

const getBaseAuthCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === "production";
  const secureOverride = parseBooleanEnv(process.env.COOKIE_SECURE);
  const sameSiteOverride = process.env.COOKIE_SAMESITE?.trim().toLowerCase();
  const domain = process.env.COOKIE_DOMAIN?.trim();

  const options = {
    httpOnly: true,
    secure: secureOverride ?? isProduction,
    sameSite: sameSiteOverride || (isProduction ? "none" : "lax"),
  };

  if (domain) {
    options.domain = domain;
  }

  return options;
};

export const getAuthCookieOptions = () => ({
  ...getBaseAuthCookieOptions(),
  maxAge: 24 * 60 * 60 * 1000,
});

export const getClearAuthCookieOptions = () => getBaseAuthCookieOptions();
