export function validateVersion(version: string): boolean {
  if (!version || version.length > 20) return false;
  return /^[a-zA-Z0-9.-]+$/.test(version);
}

export function validateUsername(username: string): boolean {
  if (!username || username.length < 3 || username.length > 16) return false;
  return /^[a-zA-Z0-9_]+$/.test(username);
}
