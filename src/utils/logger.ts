import { supabase } from '@/integrations/supabase/client';

export interface LogEntry {
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  data?: any;
  timestamp?: string;
  userId?: string;
  sessionId?: string;
  url?: string;
  userAgent?: string;
}

class Logger {
  private sessionId: string;

  constructor() {
    this.sessionId = this.generateSessionId();
  }

  private generateSessionId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private async getCurrentUserId(): Promise<string | undefined> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      return user?.id;
    } catch {
      return undefined;
    }
  }

  private async logToDatabase(entry: LogEntry) {
    try {
      const userId = await this.getCurrentUserId();
      
      await supabase.from('security_events').insert({
        user_id: userId || '00000000-0000-0000-0000-000000000000',
        event_type: 'application_log',
        severity: entry.level === 'error' ? 'high' : entry.level === 'warn' ? 'medium' : 'low',
        metadata: {
          ...entry,
          sessionId: this.sessionId,
          url: window.location.href,
          userAgent: navigator.userAgent
        }
      });
    } catch (error) {
      console.error('Failed to log to database:', error);
    }
  }

  async info(message: string, data?: any) {
    const entry: LogEntry = {
      level: 'info',
      message,
      data,
      timestamp: new Date().toISOString()
    };

    console.info(`[INFO] ${message}`, data);
    await this.logToDatabase(entry);
  }

  async warn(message: string, data?: any) {
    const entry: LogEntry = {
      level: 'warn',
      message,
      data,
      timestamp: new Date().toISOString()
    };

    console.warn(`[WARN] ${message}`, data);
    await this.logToDatabase(entry);
  }

  async error(message: string, error?: any) {
    const entry: LogEntry = {
      level: 'error',
      message,
      data: {
        error: error?.message || error,
        stack: error?.stack
      },
      timestamp: new Date().toISOString()
    };

    console.error(`[ERROR] ${message}`, error);
    await this.logToDatabase(entry);
  }

  async debug(message: string, data?: any) {
    if (process.env.NODE_ENV === 'development') {
      const entry: LogEntry = {
        level: 'debug',
        message,
        data,
        timestamp: new Date().toISOString()
      };

      console.debug(`[DEBUG] ${message}`, data);
      await this.logToDatabase(entry);
    }
  }

  // Performance logging
  async trackPerformance(operation: string, duration: number, metadata?: any) {
    await this.info(`Performance: ${operation}`, {
      duration,
      ...metadata
    });
  }

  // User action logging
  async trackUserAction(action: string, data?: any) {
    await this.info(`User Action: ${action}`, data);
  }

  // API request logging
  async trackApiRequest(endpoint: string, method: string, status: number, duration: number) {
    const level = status >= 400 ? 'error' : status >= 300 ? 'warn' : 'info';
    await this[level](`API Request: ${method} ${endpoint}`, {
      status,
      duration
    });
  }
}

export const logger = new Logger();