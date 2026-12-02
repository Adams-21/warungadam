export function resolveAccountRoleLabel(role: string): string {
  const normalized = role.trim();
  if (!normalized) {
    return "-";
  }

  return normalized
    .toLowerCase()
    .split(/[\s_]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
