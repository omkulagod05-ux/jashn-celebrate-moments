import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { SocialAuthButtons } from "@/components/SocialAuthButtons";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import jashnLogo from "@/assets/jashn-logo.png";

export default function Auth() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const isFromListing = searchParams.get("from") === "listing";
  const redirectTo = searchParams.get("redirect") || "/";

  useEffect(() => {
    if (user) {
      navigate(redirectTo);
    }
  }, [user, navigate, redirectTo]);

  const handleGoogleSignIn = async () => {
    if (isFromListing && !acceptedTerms) {
      toast({
        title: t('auth.termsRequired'),
        description: t('auth.termsRequiredDesc'),
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    
    try {
      const redirectUrl = `${window.location.origin}/`;
      
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: redirectUrl,
        },
      });

      if (error) {
        console.error("Auth error:", error);
        toast({
          title: t('auth.signInFailed'),
          description: error.message || t('auth.signInFailedDesc'),
          variant: "destructive",
        });
      }
    } catch (error: any) {
      console.error("Sign in error:", error);
      toast({
        title: t('auth.signInFailed'),
        description: t('auth.unexpectedError'),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-subtle py-12 px-4">
      <Card className="w-full max-w-md shadow-large">
        <CardHeader className="text-center space-y-4">
          <div className="flex justify-center">
            <img src={jashnLogo} alt="Jashn" className="h-16 w-auto" />
          </div>
          <CardTitle className="text-2xl font-bold">{t('auth.welcome')}</CardTitle>
          <CardDescription className="text-base">
            {t('auth.welcomeDesc')}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {isFromListing && (
            <div className="p-4 bg-secondary rounded-lg">
              <div className="flex items-start space-x-3">
                <Checkbox
                  id="terms"
                  checked={acceptedTerms}
                  onCheckedChange={(checked) => setAcceptedTerms(checked === true)}
                  className="mt-0.5"
                />
                <label htmlFor="terms" className="text-sm text-muted-foreground leading-relaxed">
                  {t('auth.acceptTerms')}{" "}
                  <button className="text-primary underline hover:text-primary/80">
                    {t('auth.termsConditions')}
                  </button>{" "}
                  {t('auth.toUseListing')}
                </label>
              </div>
            </div>
          )}
          
          <SocialAuthButtons mode="signin" />
          
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              {t('auth.newUser')}
            </p>
          </div>
          
          <div className="text-center pt-4 border-t">
            <p className="text-xs text-muted-foreground">
              {t('auth.bySigningIn')}{" "}
              <button className="text-primary underline hover:text-primary/80">
                {t('auth.termsOfService')}
              </button>{" "}
              {t('auth.and')}{" "}
              <button className="text-primary underline hover:text-primary/80">
                {t('auth.privacyPolicy')}
              </button>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}