export type AppRole = "ADMIN" | "BUYER" | "SALES";

export interface CurrentUser {
  id: string;
  email: string;
  organizationId: string;
  role: AppRole;
}
