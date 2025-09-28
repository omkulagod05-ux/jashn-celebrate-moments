import { UserProfileEnhanced } from "@/components/UserProfileEnhanced";
import { SEOHelmet } from "@/components/SEOHelmet";
import { useTranslation } from "react-i18next";

export default function Profile() {
  const { t } = useTranslation();

  return (
    <>
      <SEOHelmet 
        title={t('profile.title', 'User Profile - Jashn')}
        description={t('profile.description', 'Manage your profile, social connections, referrals, and verification status on Jashn.')}
      />
      <div className="min-h-screen bg-background">
        <UserProfileEnhanced />
      </div>
    </>
  );
}