import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { toast } from "@/hooks/use-toast";

interface SecurityEvent {
  id: string;
  user_id: string;
  event_type: 'login_attempt' | 'admin_action' | 'failed_login' | 'password_change' | 'session_timeout' | 'suspicious_activity' | 'admin_session_start' | 'password_change_failed' | 'slow_query';
  ip_address?: string;
  user_agent?: string;
  metadata: any;
  created_at: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
}

interface PasswordPolicy {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
  preventCommonPasswords: boolean;
}

export const useSecurityManager = () => {
  const { user, profile } = useAuth();
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);
  const [sessionTimeout, setSessionTimeout] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const passwordPolicy: PasswordPolicy = {
    minLength: 12,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    preventCommonPasswords: true
  };

  // Validate password against security policy
  const validatePassword = (password: string): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    if (password.length < passwordPolicy.minLength) {
      errors.push(`Password must be at least ${passwordPolicy.minLength} characters long`);
    }

    if (passwordPolicy.requireUppercase && !/[A-Z]/.test(password)) {
      errors.push("Password must contain at least one uppercase letter");
    }

    if (passwordPolicy.requireLowercase && !/[a-z]/.test(password)) {
      errors.push("Password must contain at least one lowercase letter");
    }

    if (passwordPolicy.requireNumbers && !/\d/.test(password)) {
      errors.push("Password must contain at least one number");
    }

    if (passwordPolicy.requireSpecialChars && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push("Password must contain at least one special character");
    }

    // Common passwords check (simplified)
    const commonPasswords = ['password', '123456', 'admin', 'welcome'];
    if (passwordPolicy.preventCommonPasswords && 
        commonPasswords.some(common => password.toLowerCase().includes(common))) {
      errors.push("Password contains common patterns and is not secure");
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  };

  // Log security events
  const logSecurityEvent = async (
    eventType: SecurityEvent['event_type'],
    metadata: any = {},
    severity: SecurityEvent['severity'] = 'medium'
  ) => {
    if (!user) return;

    try {
      const { error } = await supabase.from('security_events').insert({
        user_id: user.id,
        event_type: eventType,
        ip_address: metadata.ip_address,
        user_agent: navigator.userAgent,
        metadata,
        severity
      });
      
      if (error) {
        console.error('Failed to log security event:', error);
      }
    } catch (error) {
      console.error('Failed to log security event:', error);
    }
  };

  // Check for suspicious activity
  const checkSuspiciousActivity = async () => {
    if (!user) return;

    try {
      // Check for multiple failed login attempts
      const { data: failedLogins, error } = await supabase
        .from('security_events')
        .select('*')
        .eq('user_id', user.id)
        .eq('event_type', 'failed_login')
        .gte('created_at', new Date(Date.now() - 15 * 60 * 1000).toISOString()) // Last 15 minutes
        .order('created_at', { ascending: false });

      if (!error && failedLogins && failedLogins.length >= 5) {
        await logSecurityEvent('suspicious_activity', {
          reason: 'Multiple failed login attempts',
          attempts: failedLogins.length
        }, 'high');

        toast({
          title: "Security Alert",
          description: "Multiple failed login attempts detected. Your account may be at risk.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Failed to check suspicious activity:', error);
    }
  };

  // Admin session management
  const initializeAdminSession = () => {
    if (profile?.role === 'admin') {
      // Set 30-minute timeout for admin sessions
      const timeout = setTimeout(() => {
        handleAdminSessionTimeout();
      }, 30 * 60 * 1000); // 30 minutes

      setSessionTimeout(timeout as unknown as number);

      // Log admin session start
      logSecurityEvent('admin_session_start', {
        session_duration: '30_minutes'
      }, 'medium');
    }
  };

  const handleAdminSessionTimeout = async () => {
    await logSecurityEvent('session_timeout', {
      reason: 'Admin session timeout',
      duration: '30_minutes'
    }, 'medium');

    toast({
      title: "Session Timeout",
      description: "Your admin session has expired for security reasons. Please log in again.",
      variant: "destructive",
    });

    // Sign out user
    await supabase.auth.signOut();
  };

  const refreshAdminSession = () => {
    if (sessionTimeout) {
      clearTimeout(sessionTimeout);
    }
    initializeAdminSession();
  };

  // Fetch security events for admin dashboard
  const fetchSecurityEvents = async () => {
    if (profile?.role !== 'admin') return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('security_events')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);

      if (!error && data) {
        setSecurityEvents(data as SecurityEvent[]);
      }
    } catch (error) {
      console.error('Failed to fetch security events:', error);
    } finally {
      setLoading(false);
    }
  };

  // Enhanced password change with validation
  const changePasswordSecure = async (newPassword: string, currentPassword: string) => {
    const validation = validatePassword(newPassword);
    
    if (!validation.isValid) {
      toast({
        title: "Password Policy Violation",
        description: validation.errors.join('. '),
        variant: "destructive",
      });
      return { success: false, errors: validation.errors };
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) throw error;

      await logSecurityEvent('password_change', {
        strength: 'strong',
        policy_compliant: true
      }, 'low');

      toast({
        title: "Password Updated",
        description: "Your password has been successfully updated with enhanced security.",
      });

      return { success: true };
    } catch (error: any) {
      await logSecurityEvent('password_change_failed', {
        error: error.message
      }, 'medium');

      toast({
        title: "Password Update Failed",
        description: error.message,
        variant: "destructive",
      });

      return { success: false, error: error.message };
    }
  };

  useEffect(() => {
    if (user) {
      checkSuspiciousActivity();
      initializeAdminSession();
    }

    return () => {
      if (sessionTimeout) {
        clearTimeout(sessionTimeout);
      }
    };
  }, [user, profile]);

  return {
    passwordPolicy,
    validatePassword,
    logSecurityEvent,
    checkSuspiciousActivity,
    refreshAdminSession,
    fetchSecurityEvents,
    changePasswordSecure,
    securityEvents,
    loading
  };
};