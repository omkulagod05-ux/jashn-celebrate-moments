"use client";
import { useState, useEffect } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

interface TermsCheckboxProps {
  userId: string;
  onMobileVerified: (mobile: string) => void;
}

export function TermsCheckbox({ userId, onMobileVerified }: TermsCheckboxProps) {
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [hasVerifiedMobile, setHasVerifiedMobile] = useState<boolean | null>(null);

  // Fetch user mobile verification status once
  useEffect(() => {
    async function fetchUser() {
      const { data, error } = await supabase
        .from("profiles")
        .select("mobile, mobile_verified")
        .eq("id", userId)
        .single();

      if (!error && data) {
        setHasVerifiedMobile(!!data.mobile_verified);
      }
    }
    fetchUser();
  }, [userId]);

  const handleCheckboxChange = async (checked: boolean) => {
    setTermsAccepted(!!checked);

    if (!checked) return; // user unchecking, do nothing

    if (hasVerifiedMobile) return; // mobile already verified

    // // Open MobileVerifyPopup to enter and verify number
    // openPopup(
    //         <InforPp/>
    // );
  };

  return (
    <div className="flex items-start space-x-2">
      <Checkbox
        id="terms"
        checked={termsAccepted}
        onCheckedChange={handleCheckboxChange}
      />

      <div className="text-sm">
        <Label htmlFor="terms">
          I agree to the{' '}
          <button
            type="button"
            className="text-primary underline"
            onClick={() => console.log("Show T&C modal")}
          >
            Terms and Conditions
          </button>
        </Label>
      </div>
    </div>
  );
}
