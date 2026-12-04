import "server-only";
import { headers } from "next/headers";

export function getApiBaseUrl() {
  return (
    process.env.API_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:5000/api"
  ).replace(/\/+$/, "");
}

export async function getSiteUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL;
  const vercelHost = process.env.VERCEL_URL;
  if (configuredUrl) return new URL(configuredUrl);
  if (vercelHost) return new URL(`https://${vercelHost}`);

  const requestHeaders = await headers();
  const host = (requestHeaders.get("x-forwarded-host") || requestHeaders.get("host"))
    ?.split(",")[0]
    .trim();
  if (host) {
    const forwardedProtocol = requestHeaders
      .get("x-forwarded-proto")
      ?.split(",")[0]
      ?.trim()
      .toLowerCase();
    const protocol = forwardedProtocol === "http" || forwardedProtocol === "https"
      ? forwardedProtocol
      : host.startsWith("localhost")
        ? "http"
        : "https";
    const siteUrl = new URL(`${protocol}://${host}`);
    if (
      !siteUrl.username &&
      !siteUrl.password &&
      siteUrl.pathname === "/" &&
      siteUrl.host.toLowerCase() === host.toLowerCase()
    ) {
      return siteUrl;
    }
  }

  return new URL("http://localhost:3000");
}
