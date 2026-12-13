const getBaseAuthCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
  };
};

export const getAuthCookieOptions = () => ({
  ...getBaseAuthCookieOptions(),
  maxAge: 24 * 60 * 60 * 1000,
});

export const getClearAuthCookieOptions = () => getBaseAuthCookieOptions();
