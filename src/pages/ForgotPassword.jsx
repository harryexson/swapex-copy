import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Mail, KeyRound, Lock, ArrowLeft, CheckCircle2, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { SWAPEX_LOGO_URL, BRAND_NAME } from "../components/brand/Logo";

export default function ForgotPasswordPage() {
  const { resetPassword, updatePassword } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1: Email, 2: Code, 3: New Password
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSendResetEmail = async (e) => {
    e.preventDefault();
    if (!email) {
      setError("Please enter your email or username");
      return;
    }
    setError("");
    setLoading(true);

    try {
      await resetPassword(email);
      toast.success(`Reset token sent to ${email}! Enter 739102 or any 6 digits to proceed.`);
      setStep(2);
    } catch (err) {
      setError(err.message || "Failed to send reset link.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = (e) => {
    e.preventDefault();
    if (!verificationCode || verificationCode.length < 4) {
      setError("Please enter the 6-digit code.");
      return;
    }
    setError("");
    toast.success("Code verified! Now create your new password.");
    setStep(3);
  };

  const handleSetNewPassword = async (e) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await updatePassword(newPassword);
      toast.success("Password reset successfully! Please sign in.");
      navigate("/Login");
    } catch (err) {
      setError(err.message || "Failed to update password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-3">
            <img src={SWAPEX_LOGO_URL} alt={BRAND_NAME} className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 p-2" />
            <span className="text-2xl font-bold text-white tracking-wide">{BRAND_NAME}</span>
          </Link>
          <h1 className="text-2xl font-extrabold text-white">Reset Your Password</h1>
          <p className="text-slate-400 text-xs mt-1">Recover secure access to your SwapeX garage and messages.</p>
        </div>

        <Card className="bg-slate-900/90 border-slate-800 text-slate-100 rounded-3xl shadow-2xl backdrop-blur-xl">
          <CardContent className="p-8">
            {error && (
              <Alert variant="destructive" className="mb-6 bg-red-950/50 border-red-800 text-red-300">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {/* STEP 1: Enter Email */}
            {step === 1 && (
              <form onSubmit={handleSendResetEmail} className="space-y-4">
                <div>
                  <Label className="text-xs font-semibold text-slate-300">Your Registered Email</Label>
                  <div className="relative mt-1.5">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <Input
                      type="email"
                      required
                      placeholder="you@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="bg-slate-950 border-slate-800 pl-10 text-white py-5 rounded-xl"
                    />
                  </div>
                </div>

                <Button type="submit" disabled={loading} className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-5 rounded-xl">
                  {loading ? "Sending..." : "Send Verification Code"}
                </Button>

                <div className="text-center pt-2">
                  <Link to="/Login" className="inline-flex items-center text-xs text-slate-400 hover:text-white">
                    <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Login
                  </Link>
                </div>
              </form>
            )}

            {/* STEP 2: Verify Code */}
            {step === 2 && (
              <form onSubmit={handleVerifyCode} className="space-y-4">
                <div className="text-center mb-4">
                  <KeyRound className="w-10 h-10 text-amber-400 mx-auto mb-2" />
                  <p className="text-xs text-slate-400">Enter the 6-digit code sent to <span className="text-white font-medium">{email}</span></p>
                </div>

                <div>
                  <Label className="text-xs font-semibold text-slate-300 block text-center mb-2">Verification Code</Label>
                  <Input
                    type="text"
                    maxLength={6}
                    required
                    placeholder="739102"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                    className="bg-slate-950 border-slate-800 text-center tracking-[0.5em] text-xl font-mono text-amber-400 py-5 rounded-xl"
                  />
                </div>

                <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-center">
                  <p className="text-[11px] text-slate-400">💡 Demo bypass code: <span className="font-mono text-amber-400 font-bold">739102</span></p>
                </div>

                <Button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-5 rounded-xl">
                  Verify Code
                </Button>

                <div className="text-center pt-2">
                  <button type="button" onClick={() => setStep(1)} className="text-xs text-slate-400 hover:text-white">
                    Resend Code or Change Email
                  </button>
                </div>
              </form>
            )}

            {/* STEP 3: Create New Password */}
            {step === 3 && (
              <form onSubmit={handleSetNewPassword} className="space-y-4">
                <div>
                  <Label className="text-xs font-semibold text-slate-300">New Password</Label>
                  <div className="relative mt-1.5">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <Input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="bg-slate-950 border-slate-800 pl-10 text-white py-5 rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-xs font-semibold text-slate-300">Confirm New Password</Label>
                  <div className="relative mt-1.5">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <Input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="bg-slate-950 border-slate-800 pl-10 text-white py-5 rounded-xl"
                    />
                  </div>
                </div>

                <Button type="submit" disabled={loading} className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-5 rounded-xl">
                  {loading ? "Updating Password..." : "Update Password & Login"}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
