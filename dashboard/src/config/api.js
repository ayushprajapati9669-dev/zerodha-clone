import axios from "axios";

const isLocalHost = () =>
  typeof window !== "undefined" &&
  ["localhost", "127.0.0.1"].includes(window.location.hostname);

export const normalizeBaseUrl = (value) => {
  if (!value || typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed) return "";

  const hasScheme = /^https?:\/\//i.test(trimmed);
  const isLocal = /^(localhost|127\.0\.0\.1)(:|\/|$)/i.test(trimmed);
  const candidate = hasScheme
    ? trimmed
    : `${isLocal ? "http" : "https"}://${trimmed}`;

  try {
    return new URL(candidate).toString().replace(/\/+$/, "");
  } catch {
    return trimmed.replace(/\/+$/, "");
  }
};

const resolveApiBaseUrl = () => {
  const configured = normalizeBaseUrl(import.meta.env.VITE_API_URL);
  if (configured) return configured;

  if (import.meta.env.DEV || isLocalHost()) {
    const port = import.meta.env.VITE_API_PORT || "3000";
    return `http://localhost:${port}`;
  }

  console.error(
    "[config/api] VITE_API_URL is not configured for production build.",
  );
  return "";
};

const resolveAppUrl = (envValue, fallbackPort, path, envName) => {
  const configured = normalizeBaseUrl(envValue);
  let baseUrl = configured;

  if (!baseUrl) {
    if (import.meta.env.DEV || isLocalHost()) {
      baseUrl = `http://localhost:${fallbackPort}`;
    } else {
      console.error(
        `[config/api] ${envName} is not configured for production build.`,
      );
      baseUrl = typeof window !== "undefined" ? window.location.origin : "";
    }
  }

  try {
    return new URL(path, baseUrl).toString();
  } catch {
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    return `${baseUrl.replace(/\/+$/, "")}${cleanPath}`;
  }
};

export const API_BASE_URL = resolveApiBaseUrl();

export const FRONTEND_LOGIN_URL = resolveAppUrl(
  import.meta.env.VITE_FRONTEND_URL,
  import.meta.env.VITE_FRONTEND_PORT || "5173",
  "/login",
  "VITE_FRONTEND_URL",
);

axios.defaults.baseURL = API_BASE_URL;
axios.defaults.withCredentials = true;
