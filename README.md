# Fiscal Gateway & Protocol Translation Middleware

A high-concurrency TypeScript / Node.js middleware service designed to bridge modern frontend clients (REST / JSON) with legacy SOAP / XML services. Includes token caching with mutex-based concurrency locking and automated PII log sanitization.

## Architecture Overview

```
[Frontend Client] (React / Mobile)
        |
   JSON / REST
        v
+-------------------------------------------------------------+
|                 FISCAL GATEWAY MIDDLEWARE                   |
|                                                             |
|  [PII Sanitizer]     -> Strips sensitive data from logs     |
|  [Token Manager]     -> Mutex lock to prevent auth storms   |
|  [SOAP Translator]   -> Signs and generates XML envelopes   |
+-------------------------------------------------------------+
        |
   Signed SOAP/XML
        v
[Upstream Fiscal / SOAP Web Services]
```

### Key Problems Solved

1. **Race Condition Prevention in Token Refresh:** When multiple requests hit the gateway during token expiration, an asynchronous mutex guarantees only one authentication request is dispatched upstream, preventing service rate-limiting or duplicate auth tickets.
2. **PII Protection:** An interceptor recursively traverses all incoming and outgoing payloads to redact Tax IDs (CUIT), credit cards, authorization headers, and private keys before logging.
3. **Protocol Decoupling:** Isolates client applications from legacy XML schemas by exposing a clean REST API.

## Getting Started

### Requirements
- Node.js 18+
- npm / yarn / pnpm

### Installation & Run

```bash
# Clone the repository
git clone https://github.com/AnastasioCampotMarcos/fiscal-gateway-middleware.git
cd fiscal-gateway-middleware

# Install dependencies
npm install

# Start in development mode
npm run dev

# Or build for production
npm run build
npm start
```

## Sample Request & Response

### Request (`POST /api/invoices/authorize`):
```json
{
  "posNumber": 1,
  "invoiceType": 1,
  "documentNumber": "20381928391",
  "totalAmount": 1500.00,
  "netAmount": 1239.67,
  "taxAmount": 260.33
}
```

### Response (`200 OK`):
```json
{
  "cae": "74281928491823",
  "caeExpirationDate": "20260905",
  "invoiceNumber": 4821,
  "result": "APPROVED",
  "processedAt": "2026-08-25T16:30:00.000Z"
}
```

## License

MIT License
