// What the browser may load and use on the public site. The build writes these lines in dist/_headers for Cloudflare
// Pages, and `npm run preview` sends the same ones, so what works there works online.

/** Real listings show pictures served by their source: same hosts as shared/housing/sources.ts. */
const PHOTO_HOSTS = ["https://milanhousing.it", "https://www.milanolocare.it"];

export function siteHeaders(convexUrl: string): Record<string, string> {
  const { origin } = new URL(convexUrl);
  const policy = {
    "default-src": ["'self'"],
    "script-src": ["'self'"],
    // Motion and Leaflet place things with inline styles.
    "style-src": ["'self'", "'unsafe-inline'"],
    "img-src": ["'self'", "data:", "blob:", origin, "https://tile.openstreetmap.org", ...PHOTO_HOSTS],
    "font-src": ["'self'", "data:"],
    "media-src": ["'self'", "blob:"],
    "connect-src": ["'self'", origin, origin.replace(/^http/, "ws")],
    "object-src": ["'none'"],
    "base-uri": ["'none'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };
  return {
    "Content-Security-Policy": Object.entries(policy)
      .map(([name, values]) => `${name} ${values.join(" ")}`)
      .join("; "),
    "Permissions-Policy": "camera=(self), geolocation=(self), microphone=(), payment=()",
    // The map tiles ask to know which site is loading them. Listing photos send nothing: see Photo.tsx.
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Content-Type-Options": "nosniff",
  };
}

/** Files in /assets have their content in the name, so they can be kept for ever. */
export function headersFile(convexUrl: string): string {
  const lines = Object.entries(siteHeaders(convexUrl)).map(([name, value]) => `  ${name}: ${value}`);
  return ["/*", ...lines, "", "/assets/*", "  Cache-Control: public, max-age=31536000, immutable", ""].join("\n");
}
