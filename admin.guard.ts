import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from "@nestjs/common";
import { CurrentUser } from "../../auth/auth.types";

@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const user = context.switchToHttp().getRequest().user as CurrentUser | undefined;
    if (!user || user.role !== "ADMIN") {
      throw new ForbiddenException("Admin access required");
    }
    return true;
  }
}
