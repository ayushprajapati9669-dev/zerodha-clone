import axios from "axios";

const isLocalHost = () =>
  typeof window !== "undefined" &&
  ["localhost", "127.0.0.1"].includes(window.location.hostname);

export const normalizeBaseUrl = (value) => {
  if (!value || typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!trimmed || trimmed === "/") return "";

  if (trimmed.startsWith("/")) {
    const origin =
      typeof window !== "undefined" ? window.location.origin : "";
    if (!origin) return trimmed.replace(/\/+$/, "");
    try {
      return new URL(trimmed, origin).toString().replace(/\/+$/, "");
    } catch {
      return trimmed.replace(/\/+$/, "");
    }
  }

  const hasScheme = /^https?:\/\//i.test(trimmed);
  const isLocalOrIp =
    /^(localhost|127\.0\.0\.1|\d{1,3}(?:\.\d{1,3}){3})(?::|\/|$)/i.test(
      trimmed,
    );
  const candidate = hasScheme
    ? trimmed
    : `${isLocalOrIp ? "http" : "https"}://${trimmed}`;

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

  // Same-origin deployment (e.g. Nginx reverse-proxying /api)
  return "";
};

const resolveAppUrl = (envValue, fallbackPort, path) => {
  const configured = normalizeBaseUrl(envValue);
  let baseUrl = configured;

  if (!baseUrl) {
    if (import.meta.env.DEV || isLocalHost()) {
      baseUrl = `http://localhost:${fallbackPort}`;
    } else {
      baseUrl = typeof window !== "undefined" ? window.location.origin : "";
    }
  }

  if (!baseUrl) {
    return path.startsWith("/") ? path : `/${path}`;
  }

  try {
    return new URL(path, baseUrl).toString();
  } catch {
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    return `${baseUrl.replace(/\/+$/, "")}${cleanPath}`;
  }
};

export const API_BASE_URL = resolveApiBaseUrl();

export const DASHBOARD_URL = resolveAppUrl(
  import.meta.env.VITE_DASHBOARD_URL,
  import.meta.env.VITE_DASHBOARD_PORT || "5174",
  "/dashboard/",
);

axios.defaults.baseURL = API_BASE_URL;
