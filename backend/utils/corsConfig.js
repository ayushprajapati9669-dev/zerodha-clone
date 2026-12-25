/**
 * Normalize an origin string or URL into its HTTP origin (scheme + host + port),
 * stripping any trailing slashes or paths so CORS comparisons match browser Origin headers.
 */
export const normalizeOrigin = (value) => {
  if (!value || typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";

  const hasScheme = /^https?:\/\//i.test(trimmed);
  const isLocal = /^(localhost|127\.0\.0\.1)(:|\/|$)/i.test(trimmed);
  const candidate = hasScheme
    ? trimmed
    : `${isLocal ? "http" : "https"}://${trimmed}`;

  try {
    return new URL(candidate).origin;
  } catch {
    return trimmed.replace(/\/+$/, "");
  }
};

/**
 * Build deduplicated list of allowed CORS origins from env vars with localhost fallbacks.
 */
export const buildAllowedOrigins = (env = process.env) => {
  const frontendPort = String(env.FRONTEND_PORT || "5173").trim() || "5173";
  const dashboardPort = String(env.DASHBOARD_PORT || "5174").trim() || "5174";

  const localFallbacks = [
    `http://localhost:${frontendPort}`,
    `http://127.0.0.1:${frontendPort}`,
    `http://localhost:${dashboardPort}`,
    `http://127.0.0.1:${dashboardPort}`,
  ];

  const configuredOrigins = [
    env.FRONTEND_URL || "",
    env.DASHBOARD_URL || "",
    ...(env.CLIENT_URLS || "").split(","),
  ];

  return [
    ...new Set(
      [...localFallbacks, ...configuredOrigins]
        .map(normalizeOrigin)
        .filter(Boolean),
    ),
  ];
};

export const createCorsOptions = (env = process.env) => ({
  origin: buildAllowedOrigins(env),
  credentials: true,
});
