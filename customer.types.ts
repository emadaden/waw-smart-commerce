export type CustomerApplicationStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface CustomerApplication {
  id: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  taxNumber?: string;
  status: CustomerApplicationStatus;
  createdAt: string;
}
