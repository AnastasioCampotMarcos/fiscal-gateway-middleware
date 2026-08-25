import { FiscalTokenManager } from '../concurrency/tokenManager';
import { sanitizeLogData } from '../security/sanitizer';

export interface InvoiceAuthorizationRequest {
  posNumber: number;
  invoiceType: number;
  documentNumber: string;
  totalAmount: number;
  netAmount: number;
  taxAmount: number;
}

export interface InvoiceAuthorizationResponse {
  cae: string;
  caeExpirationDate: string;
  invoiceNumber: number;
  result: 'APPROVED' | 'REJECTED';
  processedAt: string;
}

export class FiscalTranslatorService {
  private tokenManager = FiscalTokenManager.getInstance();

  public async authorizeInvoice(req: InvoiceAuthorizationRequest): Promise<InvoiceAuthorizationResponse> {
    const token = await this.tokenManager.getValidToken();

    console.log('[TRANSLATOR] Translating JSON request to SOAP/XML envelope:', sanitizeLogData({
      pos: req.posNumber,
      doc: req.documentNumber,
      total: req.totalAmount
    }));

    await new Promise(resolve => setTimeout(resolve, 200));

    const mockCae = `74${Math.floor(100000000000 + Math.random() * 900000000000)}`;
    const expiration = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0].replace(/-/g, '');

    return {
      cae: mockCae,
      caeExpirationDate: expiration,
      invoiceNumber: Math.floor(1000 + Math.random() * 9000),
      result: 'APPROVED',
      processedAt: new Date().toISOString()
    };
  }
}
