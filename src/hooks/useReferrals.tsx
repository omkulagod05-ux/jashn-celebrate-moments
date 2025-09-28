import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

interface Referral {
  id: string;
  referrer_id: string;
  referred_id: string;
  referral_code: string;
  status: 'pending' | 'completed' | 'rewarded';
  rewards_earned: number;
  created_at: string;
  completed_at?: string;
  referred_profile?: {
    name: string;
    avatar_url: string;
  };
}

export function useReferrals() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation();
  
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [myReferralCode, setMyReferralCode] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [totalEarnings, setTotalEarnings] = useState(0);

  useEffect(() => {
    if (user) {
      fetchReferralData();
    }
  }, [user]);

  const fetchReferralData = async () => {
    if (!user) return;

    try {
      // Fetch referrals made by the user
      const { data: referralsData } = await supabase
        .from('referrals')
        .select(`
          *
        `)
        .eq('referrer_id', user.id)
        .order('created_at', { ascending: false });

      // Generate or get existing referral code
      let code = '';
      if (referralsData && referralsData.length > 0) {
        code = referralsData[0].referral_code.substring(0, 8);
      } else {
        // Generate a new code using the database function
        const { data: codeData } = await supabase.rpc('generate_referral_code');
        code = codeData || '';
      }

      setReferrals((referralsData || []) as Referral[]);
      setMyReferralCode(code);
      
      // Calculate total earnings
      const earnings = referralsData?.reduce((sum, ref) => sum + (ref.rewards_earned || 0), 0) || 0;
      setTotalEarnings(earnings);
    } catch (error) {
      console.error('Error fetching referral data:', error);
    } finally {
      setLoading(false);
    }
  };

  const createReferral = async (referredUserId: string) => {
    if (!user || !myReferralCode) return;

    try {
      const { error } = await supabase
        .from('referrals')
        .insert({
          referrer_id: user.id,
          referred_id: referredUserId,
          referral_code: myReferralCode,
        });

      if (error) throw error;

      toast({
        title: t('referrals.success'),
        description: t('referrals.userReferred'),
      });

      fetchReferralData();
    } catch (error: any) {
      toast({
        title: t('referrals.error'),
        description: error.message,
        variant: "destructive",
      });
    }
  };

  const shareReferralCode = async (method: 'copy' | 'whatsapp' | 'email') => {
    if (!myReferralCode) return;

    const referralUrl = `${window.location.origin}?ref=${myReferralCode}`;
    const message = t('referrals.shareMessage', { code: myReferralCode, url: referralUrl });

    switch (method) {
      case 'copy':
        try {
          await navigator.clipboard.writeText(referralUrl);
          toast({
            title: t('referrals.copied'),
            description: t('referrals.linkCopied'),
          });
        } catch (error) {
          toast({
            title: t('referrals.copyError'),
            description: t('referrals.copyFailure'),
            variant: "destructive",
          });
        }
        break;
      
      case 'whatsapp':
        window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
        break;
      
      case 'email':
        window.open(`mailto:?subject=${encodeURIComponent(t('referrals.emailSubject'))}&body=${encodeURIComponent(message)}`, '_blank');
        break;
    }
  };

  const checkReferralCode = async (code: string) => {
    try {
      const { data } = await supabase
        .from('referrals')
        .select('referrer_id, status')
        .eq('referral_code', code)
        .single();

      return data;
    } catch (error) {
      return null;
    }
  };

  const processReferral = async (referralCode: string) => {
    if (!user) return;

    try {
      const referralData = await checkReferralCode(referralCode);
      
      if (referralData && referralData.status === 'pending') {
        // Mark referral as completed
        const { error } = await supabase
          .from('referrals')
          .update({
            status: 'completed',
            completed_at: new Date().toISOString(),
          })
          .eq('referral_code', referralCode)
          .eq('referred_id', user.id);

        if (!error) {
          toast({
            title: t('referrals.welcome'),
            description: t('referrals.referralProcessed'),
          });
        }
      }
    } catch (error) {
      console.error('Error processing referral:', error);
    }
  };

  return {
    referrals,
    myReferralCode,
    totalEarnings,
    loading,
    createReferral,
    shareReferralCode,
    checkReferralCode,
    processReferral,
    refetch: fetchReferralData,
  };
}