import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

interface UserVerification {
  id: string;
  user_id: string;
  verification_type: 'email' | 'phone' | 'identity' | 'business';
  status: 'pending' | 'verified' | 'rejected';
  verification_data: any;
  verified_at?: string;
  verified_by?: string;
  created_at: string;
  updated_at: string;
}

export function useUserVerification() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation();
  
  const [verifications, setVerifications] = useState<UserVerification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchVerifications();
    }
  }, [user]);

  const fetchVerifications = async () => {
    if (!user) return;

    try {
      const { data } = await supabase
        .from('user_verifications')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      setVerifications((data || []) as UserVerification[]);
    } catch (error) {
      console.error('Error fetching verifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const requestVerification = async (
    type: 'email' | 'phone' | 'identity' | 'business',
    data: any
  ) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('user_verifications')
        .insert({
          user_id: user.id,
          verification_type: type,
          verification_data: data,
        });

      if (error) throw error;

      toast({
        title: t('verification.requestSubmitted'),
        description: t('verification.requestSubmittedDesc'),
      });

      fetchVerifications();
    } catch (error: any) {
      toast({
        title: t('verification.requestError'),
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const requestEmailVerification = async () => {
    if (!user?.email) return;

    await requestVerification('email', {
      email: user.email,
      requested_at: new Date().toISOString(),
    });
  };

  const requestPhoneVerification = async (phone: string) => {
    await requestVerification('phone', {
      phone,
      requested_at: new Date().toISOString(),
    });
  };

  const requestIdentityVerification = async (identityData: {
    documentType: string;
    documentNumber: string;
    documentImages: string[];
  }) => {
    await requestVerification('identity', {
      ...identityData,
      requested_at: new Date().toISOString(),
    });
  };

  const requestBusinessVerification = async (businessData: {
    businessName: string;
    businessType: string;
    businessRegistration: string;
    businessDocuments: string[];
  }) => {
    await requestVerification('business', {
      ...businessData,
      requested_at: new Date().toISOString(),
    });
  };

  const getVerificationStatus = (type: 'email' | 'phone' | 'identity' | 'business') => {
    const verification = verifications.find(v => v.verification_type === type);
    return verification?.status || 'not_requested';
  };

  const isVerified = (type: 'email' | 'phone' | 'identity' | 'business') => {
    return getVerificationStatus(type) === 'verified';
  };

  const getVerificationLevel = () => {
    const verifiedTypes = verifications.filter(v => v.status === 'verified').length;
    return Math.min(verifiedTypes, 5); // Max level 5
  };

  const getTrustScore = () => {
    const baseScore = 50;
    const verificationBonus = getVerificationLevel() * 10;
    return Math.min(baseScore + verificationBonus, 100);
  };

  return {
    verifications,
    loading,
    requestEmailVerification,
    requestPhoneVerification,
    requestIdentityVerification,
    requestBusinessVerification,
    getVerificationStatus,
    isVerified,
    getVerificationLevel,
    getTrustScore,
    refetch: fetchVerifications,
  };
}