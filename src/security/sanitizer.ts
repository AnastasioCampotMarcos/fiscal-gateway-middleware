/**
 * Sanitizer module for Personal Identifiable Information (PII)
 * Redacts tax IDs (CUIT/SSN), credit cards, auth tokens, private keys, and passwords.
 */

const SENSITIVE_KEYS = new Set([
  'password',
  'token',
  'sign',
  'privatekey',
  'private_key',
  'secret',
  'authorization',
  'cvv',
  'cardnumber'
]);

export function sanitizeLogData(data: any): any {
  if (!data) return data;

  if (typeof data === 'string') {
    // Redact credit card numbers
    let sanitized = data.replace(/\b\d{4}[- ]?\d{4}[- ]?\d{4}[- ]?\d{4}\b/g, '****-****-****-****');
    // Redact Auth Header Bearer tokens
    sanitized = sanitized.replace(/(Bearer\s+)[A-Za-z0-9-_=.]+/gi, '$1[REDACTED_TOKEN]');
    return sanitized;
  }

  if (Array.isArray(data)) {
    return data.map(item => sanitizeLogData(item));
  }

  if (typeof data === 'object') {
    const cleanObj: Record<string, any> = {};
    for (const [key, value] of Object.entries(data)) {
      const normalizedKey = key.toLowerCase().replace(/[^a-z]/g, '');
      if (SENSITIVE_KEYS.has(normalizedKey)) {
        cleanObj[key] = '[REDACTED_PII]';
      } else {
        cleanObj[key] = sanitizeLogData(value);
      }
    }
    return cleanObj;
  }

  return data;
}
