
import { ROLES, type Role } from "@/lib/roles";

export const PERMISSIONS = {
  dashboard: {
    read: [ROLES.ADMIN, ROLES.DEVELOPER, ROLES.VIEWER],
  },

  webhooks: {
    read: [ROLES.ADMIN, ROLES.DEVELOPER, ROLES.VIEWER],
    create: [ROLES.ADMIN, ROLES.DEVELOPER],
    update: [ROLES.ADMIN, ROLES.DEVELOPER],
    delete: [ROLES.ADMIN],
  },

  cronJobs: {
    read: [ROLES.ADMIN, ROLES.DEVELOPER, ROLES.VIEWER],
    create: [ROLES.ADMIN, ROLES.DEVELOPER],
    update: [ROLES.ADMIN, ROLES.DEVELOPER],
    delete: [ROLES.ADMIN],
  },

  documents: {
    read: [ROLES.ADMIN, ROLES.DEVELOPER, ROLES.VIEWER],
    create: [ROLES.ADMIN, ROLES.DEVELOPER],
    update: [ROLES.ADMIN, ROLES.DEVELOPER],
    delete: [ROLES.ADMIN],
  },

  users: {
    read: [ROLES.ADMIN],
    create: [ROLES.ADMIN],
    update: [ROLES.ADMIN],
    delete: [ROLES.ADMIN],
    manageRoles: [ROLES.ADMIN],
  },

  settings: {
    read: [ROLES.ADMIN, ROLES.DEVELOPER, ROLES.VIEWER],
    update: [ROLES.ADMIN],
  },
} as const;

export function hasPermission(
  role: Role,
  resource: keyof typeof PERMISSIONS,
  action: string
): boolean {
  const permissions = PERMISSIONS[resource] as Record<
    string,
    readonly string[]
  >;

  return permissions[action]?.includes(role) ?? false;
}
