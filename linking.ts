import * as Linking from "expo-linking";

/**
 * Default page when no path is provided in a custom-scheme link.
 * Change this if your WebView base URL changes.
 */
export const DEFAULT_WEB_URL = "https://thread-messenger-ismoil.ngrok.io";

/**
 * Maps an incoming deep link to the URL the WebView should load.
 *
 * Supported:
 * - `https://...` / `http://...` — used as-is (Universal Links / App Links).
 * - `thread-messenger://?url=<encoded https URL>` — opens that page.
 * - `thread-messenger:///path/to/page` — opens `${origin}/path/to/page` (note triple slash).
 */
export function resolveIncomingLinkToWebUri(
  incoming: string,
  defaultBase: string,
): string {
  const trimmed = incoming.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }

  try {
    const u = new URL(trimmed);
    const nested = u.searchParams.get("url");
    if (nested && /^https?:\/\//i.test(nested)) {
      return nested;
    }
    if (u.pathname && u.pathname !== "/") {
      const origin = new URL(defaultBase).origin;
      return `${origin}${u.pathname}${u.search}`;
    }
  } catch {
    // fall through to expo parse
  }

  const parsed = Linking.parse(trimmed);
  if (parsed.path) {
    const origin = new URL(defaultBase).origin;
    const p = parsed.path.startsWith("/") ? parsed.path : `/${parsed.path}`;
    return `${origin}${p}`;
  }

  return defaultBase;
}

/** Use in emails or SMS when you want `https://` links to open the app via custom scheme (dev builds). */
export function appLinkOpeningWebUrl(webUrl: string): string {
  return `thread-messenger://?url=${encodeURIComponent(webUrl)}`;
}
