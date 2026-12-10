import type { Role } from "@/lib/constants";

export type Permission =
  | "dashboard:view"
  | "leads:view_all"
  | "leads:view_assigned"
  | "leads:edit"
  | "leads:assign"
  | "leads:export"
  | "leads:delete"
  | "properties:view"
  | "properties:edit"
  | "properties:publish"
  | "properties:delete"
  | "properties:import"
  | "properties:private_fields"
  | "contacts:view"
  | "contacts:edit"
  | "settings:edit"
  | "integrations:view"
  | "content:edit"
  | "users:manage";

const MATRIX: Record<Role, Permission[]> = {
  super_admin: [
    "dashboard:view", "leads:view_all", "leads:view_assigned", "leads:edit", "leads:assign", "leads:export", "leads:delete",
    "properties:view", "properties:edit", "properties:publish", "properties:delete", "properties:import", "properties:private_fields",
    "contacts:view", "contacts:edit", "settings:edit", "integrations:view", "content:edit", "users:manage",
  ],
  admin: [
    "dashboard:view", "leads:view_all", "leads:view_assigned", "leads:edit", "leads:assign", "leads:export",
    "properties:view", "properties:edit", "properties:publish", "properties:import", "properties:private_fields",
    "contacts:view", "contacts:edit", "settings:edit", "integrations:view", "content:edit",
  ],
  // Agents work their assigned leads and can update (not publish) listings.
  agent: [
    "dashboard:view", "leads:view_assigned", "leads:edit",
    "properties:view", "properties:edit", "properties:private_fields",
    "contacts:view",
  ],
  // Editors maintain listings and website content; no leads and no owner/broker contact details.
  editor: ["properties:view", "properties:edit", "content:edit"],
};

export function can(role: Role | null | undefined, permission: Permission): boolean {
  if (!role) return false;
  return MATRIX[role]?.includes(permission) ?? false;
}

export function permissionsFor(role: Role): Permission[] {
  return [...(MATRIX[role] ?? [])];
}
