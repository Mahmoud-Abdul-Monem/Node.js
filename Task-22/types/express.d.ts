import type { UserPayload } from './types/index.ts';

declare global {
  namespace Express {
    interface Request {
      user?: UserPayload;
    }
  }
}

declare module 'express-session' {
  interface SessionData {
    user?: UserPayload;
  }
}
