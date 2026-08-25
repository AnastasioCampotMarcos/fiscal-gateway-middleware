import express, { Request, Response } from 'express';
import { FiscalTranslatorService, InvoiceAuthorizationRequest } from './services/fiscalTranslator';
import { sanitizeLogData } from './security/sanitizer';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Log incoming requests with automated PII sanitization
app.use((req, res, next) => {
  console.log(`[${req.method}] ${req.path} - Payload:`, sanitizeLogData(req.body));
  next();
});

const fiscalService = new FiscalTranslatorService();

app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'HEALTHY',
    service: 'Fiscal Gateway Middleware',
    timestamp: new Date().toISOString()
  });
});

app.post('/api/invoices/authorize', async (req: Request, res: Response) => {
  try {
    const payload: InvoiceAuthorizationRequest = req.body;
    
    if (!payload.documentNumber || !payload.totalAmount) {
      return res.status(400).json({ error: 'Missing required invoice parameters (documentNumber, totalAmount)' });
    }

    const result = await fiscalService.authorizeInvoice(payload);
    return res.status(200).json(result);
  } catch (error: any) {
    console.error('Error processing fiscal authorization:', error);
    return res.status(500).json({ error: 'Internal Fiscal Gateway Error', details: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Fiscal Gateway Middleware running on port ${PORT}`);
});
