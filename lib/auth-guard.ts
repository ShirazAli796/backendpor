import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { hasPermission } from "@/lib/permissions";
import type { Role } from "@/lib/roles";

export async function getCurrentUser() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/");
  }

  return session.user;
}

export async function requireRole(roles: Role[]) {
  const user = await getCurrentUser();

  if (!roles.includes(user.role as Role)) {
    redirect("/unauthorized");
  }

  return user;
}

export async function requirePermission(
  resource: Parameters<typeof hasPermission>[1],
  action: string,
) {
  const user = await getCurrentUser();

  if (!hasPermission(user.role as Role, resource, action)) {
    redirect("/unauthorized");
  }

  return user;
}
