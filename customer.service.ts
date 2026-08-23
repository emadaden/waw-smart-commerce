import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { createHash, randomBytes } from "crypto";
import { PrismaService } from "../../prisma.service";

const INVITATION_TTL_HOURS = 24;

@Injectable()
export class CustomerService {
  constructor(private readonly prisma: PrismaService) {}

  async apply(input: {
    companyName: string;
    contactName: string;
    email: string;
    phone: string;
    taxNumber?: string;
  }) {
    const email = input.email.trim().toLowerCase();
    const existing = await this.prisma.customerApplication.findFirst({
      where: { email, status: "PENDING" },
    });
    if (existing) {
      throw new BadRequestException("There is already a pending application for this email");
    }

    return this.prisma.customerApplication.create({
      data: { ...input, email },
    });
  }

  list() {
    return this.prisma.customerApplication.findMany({
      orderBy: { createdAt: "desc" },
      include: { organization: true },
    });
  }

  async updateStatus(id: string, status: "PENDING" | "APPROVED" | "REJECTED") {
    const application = await this.prisma.customerApplication.findUnique({
      where: { id },
    });
    if (!application) throw new NotFoundException("Application not found");

    if (status !== "APPROVED") {
      return this.prisma.customerApplication.update({
        where: { id },
        data: { status, reviewedAt: new Date() },
      });
    }

    if (application.status === "APPROVED" && application.organizationId) {
      return application;
    }

    const organization = await this.prisma.organization.create({
      data: {
        name: application.companyName,
        taxNumber: application.taxNumber,
        phone: application.phone,
        status: "ACTIVE",
      },
    });

    return this.prisma.customerApplication.update({
      where: { id },
      data: {
        status: "APPROVED",
        reviewedAt: new Date(),
        organizationId: organization.id,
      },
      include: { organization: true },
    });
  }

  async createFirstUserInvitation(applicationId: string) {
    const application = await this.prisma.customerApplication.findUnique({
      where: { id: applicationId },
      include: { organization: true },
    });

    if (!application) throw new NotFoundException("Application not found");
    if (application.status !== "APPROVED" || !application.organizationId) {
      throw new BadRequestException("Customer application must be approved first");
    }

    const existingUser = await this.prisma.user.findUnique({
      where: { email: application.email },
    });
    if (existingUser) {
      throw new ConflictException("A user already exists for this email");
    }

    await this.prisma.invitation.updateMany({
      where: {
        email: application.email,
        organizationId: application.organizationId,
        usedAt: null,
      },
      data: { usedAt: new Date() },
    });

    const rawToken = randomBytes(32).toString("base64url");
    const tokenHash = createHash("sha256").update(rawToken).digest("hex");
    const expiresAt = new Date(Date.now() + INVITATION_TTL_HOURS * 60 * 60 * 1000);

    await this.prisma.invitation.create({
      data: {
        email: application.email,
        organizationId: application.organizationId,
        tokenHash,
        expiresAt,
      },
    });

    return {
      email: application.email,
      organizationId: application.organizationId,
      expiresAt,
      token: rawToken,
      setupPath: `/invite/accept?token=${encodeURIComponent(rawToken)}`,
    };
  }
}
