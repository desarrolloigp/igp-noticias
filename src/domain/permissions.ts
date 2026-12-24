import type { UserRole } from "@/domain/auth";

export type Permission =
  | "article:read"
  | "article:create"
  | "article:update"
  | "article:submit_review"
  | "article:publish"
  | "article:delete"
  | "user:manage";

const rolePermissions: Record<UserRole, readonly Permission[]> = {
  reader: ["article:read"],
  editor: [
    "article:read",
    "article:create",
    "article:update",
    "article:submit_review",
  ],
  admin: [
    "article:read",
    "article:create",
    "article:update",
    "article:submit_review",
    "article:publish",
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
