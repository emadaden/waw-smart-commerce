import { createParamDecorator, ExecutionContext } from "@nestjs/common";
import { CurrentUser } from "./auth.types";

export const User = createParamDecorator(
  (_data: unknown, context: ExecutionContext): CurrentUser => {
    return context.switchToHttp().getRequest().user;
  },
);
