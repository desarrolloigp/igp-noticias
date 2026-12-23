import type { UserRole } from "@/domain/auth";

export type Permission =
  | "article:read"
  | "article:create"
  | "article:update"
  | "article:delete"
  | "user:manage";

const rolePermissions: Record<UserRole, readonly Permission[]> = {
  reader: ["article:read"],
  editor: ["article:read", "article:create", "article:update"],
  admin: [
    "article:read",
    "article:create",
    "article:update",
    "article:delete",
    "user:manage",
  ],
};

export function hasPermission(
  role: UserRole,
  permission: Permission,
): boolean {
  return rolePermissions[role].includes(permission);
}
