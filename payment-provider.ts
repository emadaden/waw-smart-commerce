import { PaymentMethod } from '@prisma/client';

export type PaymentProviderCreateInput = {
  paymentId: string;
  reference: string;
  amount: number;
  currency: string;
  method: PaymentMethod;
  returnUrl: string;
};

export type PaymentProviderCreateResult = {
  provider: string;
  providerRef: string;
  checkoutUrl: string;
  status: 'PENDING' | 'AUTHORIZED' | 'PAID';
};

export interface PaymentProvider {
  createCheckout(input: PaymentProviderCreateInput): Promise<PaymentProviderCreateResult>;
  verifyWebhookSignature(rawBody: string, signature: string): boolean;
}
