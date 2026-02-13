import { JwtPayload } from 'jsonwebtoken';

// Extend Express Request type to include custom properties
declare global {
  namespace Express {
    interface Request {
      user?: {
        user_id: string;
        email: string;
        full_name: string;
        email_verified: boolean;
      };
      agent?: {
        agent_id: string;
        email: string;
        full_name: string;
        approved: boolean;
        account_status: string;
      };
      admin?: {
        admin_id: string;
        email: string;
        full_name: string;
        role: string;
      };
      userType?: 'user' | 'agent' | 'admin';
    }
  }
}

// Custom JWT Payload types
export interface UserJwtPayload extends JwtPayload {
  user_id: string;
}

export interface AgentJwtPayload extends JwtPayload {
  agent_id: string;
}

export interface AdminJwtPayload extends JwtPayload {
  admin_id: string;
}

export type CustomJwtPayload = UserJwtPayload | AgentJwtPayload | AdminJwtPayload;

// Error response type
export interface ErrorResponse {
  success: boolean;
  message: string;
  error_code: string;
  timestamp: string;
  details?: {
    name: string;
    message: string;
    stack?: string;
  };
}
