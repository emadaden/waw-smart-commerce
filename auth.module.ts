import { Global, Module } from "@nestjs/common";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { PasswordService } from "./password.service";
import { PrismaService } from "../prisma.service";

@Global()
@Module({
  controllers: [AuthController],
  providers: [AuthService, PasswordService, PrismaService],
  exports: [AuthService, PasswordService],
})
export class AuthModule {}
