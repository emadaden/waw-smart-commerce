import { Injectable } from '@nestjs/common';
import { createHmac } from 'crypto';
import { PaymentProvider, PaymentProviderCreateInput, PaymentProviderCreateResult } from './payment-provider';

@Injectable()
export class MockPaymentProvider implements PaymentProvider {
  private readonly secret = process.env.PAYMENT_WEBHOOK_SECRET ?? 'waw-local-webhook-secret';

  async createCheckout(input: PaymentProviderCreateInput): Promise<PaymentProviderCreateResult> {
    return {
      provider: 'mock-local',
      providerRef: `MOCK-${input.reference}`,
      checkoutUrl: `/payments/${input.paymentId}/checkout?provider=mock-local`,
      status: 'PENDING',
    };
  }

  verifyWebhookSignature(rawBody: string, signature: string): boolean {
    const expected = createHmac('sha256', this.secret).update(rawBody).digest('hex');
    return expected === signature;
  }
}
