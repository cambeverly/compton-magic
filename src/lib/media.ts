// Public Cloudflare R2 bucket URL for large video assets (zero egress fees).
// Swap this single constant if a custom domain (e.g. media.comptonmagic.com) is attached later.
export const R2_MEDIA_BASE =
  "https://pub-bec2e0d0e954476a85be4e6b2201a776.r2.dev";

export function r2Video(filename: string): string {
  const clean = filename.replace(/^\/+/, "");
  return `${R2_MEDIA_BASE}/${clean}`;
}
