import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

export function useSocialAuth() {
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { t } = useTranslation();

  const signInWithProvider = async (provider: 'google' | 'facebook' | 'apple') => {
    setLoading(true);
    
    try {
      const redirectUrl = `${window.location.origin}/`;
      
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: redirectUrl,
        },
      });

      if (error) {
        toast({
          title: t('auth.signInFailed'),
          description: error.message || t('auth.signInFailedDesc'),
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: t('auth.signInFailed'),
        description: t('auth.unexpectedError'),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const connectSocialAccount = async (provider: 'google' | 'facebook' | 'apple') => {
    setLoading(true);
    
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        toast({
          title: t('auth.loginRequired'),
          description: t('auth.loginRequiredDesc'),
          variant: "destructive",
        });
        return;
      }

      const redirectUrl = `${window.location.origin}/profile`;
      
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: redirectUrl,
        },
      });

      if (error) {
        toast({
          title: t('auth.connectionFailed'),
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: t('auth.connectionSuccess'),
          description: t('auth.accountConnected', { provider }),
        });
      }
    } catch (error: any) {
      toast({
        title: t('auth.connectionFailed'),
        description: t('auth.unexpectedError'),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const disconnectSocialAccount = async (provider: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) return;

      await supabase
        .from('social_connections')
        .delete()
        .eq('user_id', user.id)
        .eq('provider', provider);

      toast({
        title: t('auth.disconnectionSuccess'),
        description: t('auth.accountDisconnected', { provider }),
      });
    } catch (error: any) {
      toast({
        title: t('auth.disconnectionFailed'),
        description: error.message,
        variant: "destructive",
      });
    }
  };

  return {
    loading,
    signInWithProvider,
    connectSocialAccount,
    disconnectSocialAccount,
  };
}