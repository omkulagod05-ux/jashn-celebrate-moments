import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useUserSocial } from "@/hooks/useUserSocial";
import { useReferrals } from "@/hooks/useReferrals";
import { useUserVerification } from "@/hooks/useUserVerification";
import { useTranslation } from "react-i18next";
import { 
  Shield, 
  Users, 
  Heart, 
  Gift, 
  Star, 
  Share2, 
  CheckCircle,
  XCircle,
  Clock,
  Phone,
  Mail,
  Building,
  IdCard
} from "lucide-react";
import { SocialAuthButtons } from "./SocialAuthButtons";

export function UserProfileEnhanced() {
  const { user, profile } = useAuth();
  const { followers, following, reputation, loading: socialLoading } = useUserSocial();
  const { 
    myReferralCode, 
    totalEarnings, 
    referrals, 
    shareReferralCode 
  } = useReferrals();
  const { 
    verifications,
    getVerificationLevel,
    getTrustScore,
    isVerified,
    requestEmailVerification,
    requestPhoneVerification,
  } = useUserVerification();
  const { t } = useTranslation();

  const [activeTab, setActiveTab] = useState("overview");

  if (!user || !profile) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-muted-foreground">
            {t('profile.loginRequired')}
          </p>
        </CardContent>
      </Card>
    );
  }

  const trustScore = getTrustScore();
  const verificationLevel = getVerificationLevel();

  const getVerificationIcon = (type: string, status: string) => {
    switch (status) {
      case 'verified':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return null;
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <Avatar className="w-20 h-20">
                <AvatarImage src={profile.avatar_url || ""} />
                <AvatarFallback>
                  {profile.name?.charAt(0)?.toUpperCase() || user.email?.charAt(0)?.toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="text-2xl">{profile.name || user.email}</CardTitle>
                <CardDescription>{profile.role}</CardDescription>
                <div className="flex items-center space-x-2 mt-2">
                  <Badge variant="secondary" className="flex items-center space-x-1">
                    <Shield className="w-3 h-3" />
                    <span>{t('profile.trustScore')}: {trustScore}</span>
                  </Badge>
                  <Badge variant="outline" className="flex items-center space-x-1">
                    <Star className="w-3 h-3" />
                    <span>{t('profile.level')} {verificationLevel}</span>
                  </Badge>
                </div>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">{t('profile.overview')}</TabsTrigger>
          <TabsTrigger value="social">{t('profile.social')}</TabsTrigger>
          <TabsTrigger value="verification">{t('profile.verification')}</TabsTrigger>
          <TabsTrigger value="referrals">{t('profile.referrals')}</TabsTrigger>
          <TabsTrigger value="connections">{t('profile.connections')}</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center space-x-2">
                  <Users className="w-5 h-5" />
                  <span>{t('profile.social')}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>{t('profile.followers')}</span>
                    <span className="font-semibold">{followers.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t('profile.following')}</span>
                    <span className="font-semibold">{following.length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center space-x-2">
                  <Star className="w-5 h-5" />
                  <span>{t('profile.reputation')}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>{t('profile.totalBookings')}</span>
                    <span className="font-semibold">{reputation?.total_bookings || 0}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t('profile.avgRating')}</span>
                    <span className="font-semibold">{reputation?.average_rating || 0}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center space-x-2">
                  <Gift className="w-5 h-5" />
                  <span>{t('profile.referralEarnings')}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>{t('profile.totalEarnings')}</span>
                    <span className="font-semibold">₹{totalEarnings}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t('profile.referrals')}</span>
                    <span className="font-semibold">{referrals.length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="social" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>{t('profile.followers')} ({followers.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {followers.map((follow) => (
                    <div key={follow.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={follow.profile?.avatar_url || ""} />
                          <AvatarFallback>
                            {follow.profile?.name?.charAt(0)?.toUpperCase() || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm">{follow.profile?.name || 'User'}</span>
                      </div>
                    </div>
                  ))}
                  {followers.length === 0 && (
                    <p className="text-muted-foreground text-sm">{t('profile.noFollowers')}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>{t('profile.following')} ({following.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {following.map((follow) => (
                    <div key={follow.id} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <Avatar className="w-8 h-8">
                          <AvatarImage src={follow.profile?.avatar_url || ""} />
                          <AvatarFallback>
                            {follow.profile?.name?.charAt(0)?.toUpperCase() || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <span className="text-sm">{follow.profile?.name || 'User'}</span>
                      </div>
                    </div>
                  ))}
                  {following.length === 0 && (
                    <p className="text-muted-foreground text-sm">{t('profile.notFollowing')}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="verification" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('profile.verificationStatus')}</CardTitle>
              <CardDescription>
                {t('profile.verificationDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Mail className="w-5 h-5" />
                    <span>{t('verification.email')}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getVerificationIcon('email', isVerified('email') ? 'verified' : 'not_verified')}
                    {!isVerified('email') && (
                      <Button size="sm" onClick={requestEmailVerification}>
                        {t('verification.verify')}
                      </Button>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Phone className="w-5 h-5" />
                    <span>{t('verification.phone')}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getVerificationIcon('phone', isVerified('phone') ? 'verified' : 'not_verified')}
                    {!isVerified('phone') && (
                      <Button size="sm" onClick={() => requestPhoneVerification(profile.phone || '')}>
                        {t('verification.verify')}
                      </Button>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <IdCard className="w-5 h-5" />
                    <span>{t('verification.identity')}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getVerificationIcon('identity', isVerified('identity') ? 'verified' : 'not_verified')}
                    {!isVerified('identity') && (
                      <Button size="sm" variant="outline">
                        {t('verification.verify')}
                      </Button>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <Building className="w-5 h-5" />
                    <span>{t('verification.business')}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getVerificationIcon('business', isVerified('business') ? 'verified' : 'not_verified')}
                    {!isVerified('business') && (
                      <Button size="sm" variant="outline">
                        {t('verification.verify')}
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="referrals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('profile.referralProgram')}</CardTitle>
              <CardDescription>
                {t('profile.referralDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 bg-gradient-primary rounded-lg text-white">
                <h3 className="font-semibold text-lg">{t('profile.yourReferralCode')}</h3>
                <p className="text-2xl font-bold">{myReferralCode}</p>
                <div className="flex space-x-2 mt-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => shareReferralCode('copy')}
                  >
                    {t('profile.copyLink')}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => shareReferralCode('whatsapp')}
                  >
                    <Share2 className="w-4 h-4 mr-1" />
                    WhatsApp
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <h4 className="font-semibold">{t('profile.totalReferrals')}</h4>
                  <p className="text-2xl font-bold text-primary">{referrals.length}</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <h4 className="font-semibold">{t('profile.totalEarnings')}</h4>
                  <p className="text-2xl font-bold text-green-600">₹{totalEarnings}</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <h4 className="font-semibold">{t('profile.successRate')}</h4>
                  <p className="text-2xl font-bold text-blue-600">
                    {referrals.length > 0 
                      ? Math.round((referrals.filter(r => r.status === 'completed').length / referrals.length) * 100)
                      : 0}%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="connections" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('profile.socialConnections')}</CardTitle>
              <CardDescription>
                {t('profile.connectAccountsDesc')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <SocialAuthButtons mode="connect" />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}