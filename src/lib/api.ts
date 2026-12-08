"use client";

/**
 * Resilient fetch wrapper that automatically retries once on transient
 * socket/keep-alive resets so SPA tab switches and POST actions never flake.
 */
export async function apiFetch(
  input: RequestInfo | URL,
  init?: RequestInit
): Promise<Response> {
  try {
    return await fetch(input, init);
  } catch (firstErr) {
    // Retry once after a brief tick for stale HTTP/1.1 keep-alive resets
    await new Promise((r) => setTimeout(r, 120));
    try {
      return await fetch(input, init);
    } catch {
      throw firstErr;
    }
  }
}
