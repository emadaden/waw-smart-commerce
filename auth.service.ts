import { Injectable, UnauthorizedException, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../prisma.service";
import { createHash, randomBytes } from "crypto";
import { CurrentUser, AppRole } from "./auth.types";
import { PasswordService } from "./password.service";

@Injectable()
export class AuthService {
  private readonly accessTtlMs = 15 * 60 * 1000;
  private readonly refreshTtlMs = 30 * 24 * 60 * 60 * 1000;

  constructor(
    private readonly prisma: PrismaService,
    private readonly passwords: PasswordService,
  ) {}

  private token() { return randomBytes(48).toString("base64url"); }
  private hashToken(token: string) { return createHash("sha256").update(token).digest("hex"); }

  private currentUser(user: { id: string; email: string; organizationId: string; role: string }): CurrentUser {
    return { id: user.id, email: user.email, organizationId: user.organizationId, role: user.role as AppRole };
  }

  private async createSession(user: { id: string; email: string; organizationId: string; role: string }) {
    const accessToken = this.token();
    const refreshToken = this.token();
    const now = Date.now();
    await this.prisma.session.create({
      data: {
        userId: user.id,
        accessTokenHash: this.hashToken(accessToken),
        refreshTokenHash: this.hashToken(refreshToken),
        expiresAt: new Date(now + this.accessTtlMs),
        refreshExpiresAt: new Date(now + this.refreshTtlMs),
      },
    });
    return { accessToken, refreshToken, expiresIn: this.accessTtlMs / 1000, user: this.currentUser(user) };
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (!user || !(await this.passwords.verify(user.passwordHash, password))) throw new UnauthorizedException("Invalid credentials");
    return this.createSession(user);
  }

  async refresh(refreshToken: string) {
    if (!refreshToken) throw new UnauthorizedException("Missing refresh token");
    const hash = this.hashToken(refreshToken);
    const session = await this.prisma.session.findUnique({ where: { refreshTokenHash: hash }, include: { user: true } });
    const now = new Date();
    if (!session || session.revokedAt || session.refreshExpiresAt <= now || !session.user) throw new UnauthorizedException("Invalid or expired refresh token");

    const accessToken = this.token();
    const newRefreshToken = this.token();
    const updated = await this.prisma.$transaction(async tx => {
      await tx.session.update({ where: { id: session.id }, data: { revokedAt: now, lastUsedAt: now } });
      return tx.session.create({ data: {
        userId: session.userId,
        accessTokenHash: this.hashToken(accessToken),
        refreshTokenHash: this.hashToken(newRefreshToken),
        expiresAt: new Date(Date.now() + this.accessTtlMs),
        refreshExpiresAt: new Date(Date.now() + this.refreshTtlMs),
      }});
    });
    return { accessToken, refreshToken: newRefreshToken, expiresIn: this.accessTtlMs / 1000, sessionId: updated.id, user: this.currentUser(session.user) };
  }

  async logout(accessToken?: string, refreshToken?: string) {
    const hashes = [accessToken, refreshToken].filter(Boolean).map(t => this.hashToken(t as string));
    if (!hashes.length) return { success: true };
    await this.prisma.session.updateMany({ where: { OR: [{ accessTokenHash: { in: hashes } }, { refreshTokenHash: { in: hashes } }], revokedAt: null }, data: { revokedAt: new Date() } });
    return { success: true };
  }

  async acceptInvitation(token: string, password: string, name: string) {
    if (!token || !password || password.length < 12 || !name.trim()) throw new BadRequestException("A valid invitation, name, and password of at least 12 characters are required");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const invitation = await this.prisma.invitation.findUnique({ where: { tokenHash } });
    if (!invitation || invitation.usedAt || invitation.expiresAt <= new Date()) throw new UnauthorizedException("Invitation is invalid or expired");
    const passwordHash = await this.passwords.hash(password);
    return this.prisma.$transaction(async tx => {
      const claimed = await tx.invitation.updateMany({ where: { id: invitation.id, usedAt: null, expiresAt: { gt: new Date() } }, data: { usedAt: new Date() } });
      if (claimed.count !== 1) throw new UnauthorizedException("Invitation is invalid or already used");
      const existing = await tx.user.findUnique({ where: { email: invitation.email } });
      if (existing) throw new BadRequestException("A user already exists for this email");
      const user = await tx.user.create({ data: { email: invitation.email, name: name.trim(), passwordHash, role: "BUYER", organizationId: invitation.organizationId } });
      return { id: user.id, email: user.email, organizationId: user.organizationId, role: user.role };
    });
  }

  async validate(token?: string) {
    if (!token) throw new UnauthorizedException("Missing authentication");
    const session = await this.prisma.session.findUnique({ where: { accessTokenHash: this.hashToken(token) }, include: { user: true } });
    if (!session || session.revokedAt || session.expiresAt <= new Date()) throw new UnauthorizedException("Invalid or expired authentication");
    await this.prisma.session.update({ where: { id: session.id }, data: { lastUsedAt: new Date() } });
    return this.currentUser(session.user);
  }
}
