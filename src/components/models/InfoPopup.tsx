"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

interface MobileVerifyPopupProps {
  title?: string;
  message: string;
  onVerify: (mobile: string, code: string) => void;
}

export function MobileVerifyPopup({
  title = "Verify Mobile",
  message,
  onVerify,
}: MobileVerifyPopupProps) {
  const [mobile, setMobile] = useState("");
  const [code, setCode] = useState("");
  const verifyCode = "456679";

  const isMobileValid = /^\d{10}$/.test(mobile);
  const isCodeValid = /^\d{6}$/.test(code);

  const handleVerify = async () => {
    if (!isMobileValid || !isCodeValid) return;

    if (code !== verifyCode) {
      toast.error("Invalid OTP");
      return;
    }

    onVerify(mobile, code);
    toast.success("OTP verified successfully");
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, "").slice(0, 6);
    setCode(val);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className="flex items-center justify-center p-4"
      >
        <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 text-center relative">
          <AlertTriangle className="h-12 w-12 text-orange-500 mx-auto mb-3 animate-pulse" />
          <h2 className="text-lg font-bold mb-2">{title}</h2>
          <p className="text-gray-700 text-sm mb-4">{message}</p>

          {/* Mobile input */}
          <div className="mb-4 text-left">
            <label className="text-sm font-medium mb-1 block">Mob:</label>
            <div className="flex">
              <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-gray-300 bg-gray-100 text-gray-700 select-none">
                +91
              </span>
              <input
                type="tel"
                placeholder="Enter 10-digit mobile"
                value={mobile}
                maxLength={10}
                onChange={(e) =>
                  setMobile(e.target.value.replace(/\D/g, ""))
                }
                className="flex-1 border border-gray-300 rounded-r-lg px-3 py-2 outline-none focus:border-gray-600"
              />
            </div>
          </div>

          {/* OTP input */}
          <div className="mb-4 text-left">
            <label className="text-sm font-medium mb-2 block">
              Enter 6-digit code
            </label>

            <div className="flex items-center gap-3 relative">
              <div
                className="flex gap-2 flex-1 cursor-text"
                onClick={() => document.getElementById("otp-input")?.focus()}
              >
                {[...Array(6)].map((_, i) => (
                  <div
                    key={i}
                    className={`w-8 h-10 border-b-2 text-center text-lg font-medium flex items-center justify-center ${
                      code[i] ? "border-gray-800" : "border-gray-300"
                    }`}
                  >
                    {code[i] || ""}
                  </div>
                ))}
              </div>

              {/* Hidden input */}
              <input
                id="otp-input"
                type="tel"
                disabled={mobile.length <= 9}
                value={code}
                onChange={handleCodeChange}
                maxLength={6}
                autoFocus
                className="absolute w-0 h-0 opacity-0 pointer-events-none"
              />

              {/* Verify button */}
              <Button
                onClick={handleVerify}
                disabled={!isMobileValid || !isCodeValid}
                className="px-4 py-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Verify
              </Button>
            </div>

            <p className="text-xs text-gray-400 mt-1">Verify by admin</p>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
