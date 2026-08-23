import { Injectable, UnauthorizedException } from "@nestjs/common";

export interface AuthUser {
  id: string;
  organizationId?: string;
  email: string;
  role:
    | "SUPER_ADMIN"
    | "ADMIN"
    | "SALES"
    | "PROCUREMENT"
    | "WAREHOUSE"
    | "ACCOUNTING"
    | "CUSTOMER";
}

@Injectable()
export class AuthService {
  /**
   * v0.4 boundary.
   * Production implementation will use hashed passwords + JWT/session storage.
   */
  assertRole(user: AuthUser, allowed: AuthUser["role"][]): void {
    if (!allowed.includes(user.role)) {
      throw new UnauthorizedException("Insufficient permissions");
    }
  }
}
