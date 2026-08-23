import { Body, Controller, Get, Headers, Post } from "@nestjs/common";
import { AuthService } from "./auth.service";

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("login")
  login(@Body() body: { email: string; password: string }) { return this.auth.login(body.email, body.password); }

  @Post("refresh")
  refresh(@Body() body: { refreshToken: string }) { return this.auth.refresh(body.refreshToken); }

  @Post("logout")
  logout(@Headers("authorization") authorization?: string, @Body() body?: { refreshToken?: string }) {
    return this.auth.logout(authorization?.replace(/^Bearer\s+/i, ""), body?.refreshToken);
  }

  @Post("invitations/accept")
  acceptInvitation(@Body() body: { token: string; name: string; password: string }) { return this.auth.acceptInvitation(body.token, body.password, body.name); }

  @Get("me")
  async me(@Headers("authorization") authorization?: string) { return this.auth.validate(authorization?.replace(/^Bearer\s+/i, "")); }
}
