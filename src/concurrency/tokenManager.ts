import { sanitizeLogData } from '../security/sanitizer';

export interface FiscalToken {
  token: string;
  sign: string;
  expirationTime: Date;
}

export class AsyncMutex {
  private mutex = Promise.resolve();

  lock(): Promise<() => void> {
    let unlock: () => void;
    const nextMutex = new Promise<void>((resolve) => {
      unlock = resolve;
    });
    const currentMutex = this.mutex;
    this.mutex = currentMutex.then(() => nextMutex);
    return currentMutex.then(() => unlock);
  }
}

export class FiscalTokenManager {
  private static instance: FiscalTokenManager;
  private currentToken: FiscalToken | null = null;
  private mutex = new AsyncMutex();

  private constructor() {}

  public static getInstance(): FiscalTokenManager {
    if (!FiscalTokenManager.instance) {
      FiscalTokenManager.instance = new FiscalTokenManager();
    }
    return FiscalTokenManager.instance;
  }

  public async getValidToken(): Promise<FiscalToken> {
    const now = new Date();
    const safetyMarginMs = 5 * 60 * 1000;
    if (this.currentToken && (this.currentToken.expirationTime.getTime() - now.getTime() > safetyMarginMs)) {
      return this.currentToken;
    }

    const unlock = await this.mutex.lock();
    try {
      if (this.currentToken && (this.currentToken.expirationTime.getTime() - now.getTime() > safetyMarginMs)) {
        return this.currentToken;
      }

      console.log('[AUTH] Refreshing Fiscal WSAA Access Ticket & Cryptographic Signature...');
      
      await new Promise(resolve => setTimeout(resolve, 350));

      const refreshedToken: FiscalToken = {
        token: `AUTH-TICKET-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
        sign: `SIG-${Buffer.from(Date.now().toString()).toString('base64')}`,
        expirationTime: new Date(Date.now() + 12 * 60 * 60 * 1000)
      };

      this.currentToken = refreshedToken;
      console.log('[AUTH] New Access Ticket cached safely:', sanitizeLogData({
        status: 'SUCCESS',
        expiresAt: refreshedToken.expirationTime,
        token: refreshedToken.token
      }));

      return this.currentToken;
    } finally {
      unlock();
    }
  }
}
