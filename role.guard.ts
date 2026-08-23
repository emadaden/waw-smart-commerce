import { ForbiddenException } from "@nestjs/common";
import { CurrentUser, AppRole } from "./auth.types";

export function requireRole(user: CurrentUser, roles: AppRole[]) {
  if (!roles.includes(user.role)) {
    throw new ForbiddenException("Insufficient permissions");
  }
}
