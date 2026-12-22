export function validateVersion(version: string): boolean {
  if (!version || version.length > 20) return false;
  return /^[a-zA-Z0-9.-]+$/.test(version);
}

export function validateUsername(username: string): boolean {
  if (!username || username.length < 3 || username.length > 16) return false;
  return /^[a-zA-Z0-9_]+$/.test(username);
}

export function isForbiddenHost(host: string): boolean {
  const h = host.toLowerCase().replace(/^\[|\]$/g, "");
  if (
    h === "localhost" ||
    h === "127.0.0.1" ||
    h === "0.0.0.0" ||
    h === "::1" ||
    h.endsWith(".internal") ||
    h.endsWith(".local")
  ) {
    return true;
  }
  if (/^(10\.|127\.|169\.254\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(h)) {
    return true;
  }
  return false;
}
