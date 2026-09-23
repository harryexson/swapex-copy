import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, ArrowLeft, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { SWAPEX_LOGO_URL, BRAND_NAME } from "../components/brand/Logo";

export default function ResetPasswordPage() {
  const { updatePassword } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      await updatePassword(password);
      toast.success("Password has been reset successfully! Please log in.");
      navigate("/Login");
    } catch (err) {
      toast.error(err.message || "Failed to update password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-3">
            <img src={SWAPEX_LOGO_URL} alt={BRAND_NAME} className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 p-2" />
            <span className="text-2xl font-bold text-gray-900 tracking-wide">{BRAND_NAME}</span>
          </Link>
          <h1 className="text-2xl font-extrabold text-gray-900">Create New Password</h1>
          <p className="text-slate-400 text-xs mt-1">Enter your new password below.</p>
        </div>

        <Card className="bg-slate-900/90 border-slate-800 text-slate-100 rounded-3xl shadow-2xl">
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label className="text-xs font-semibold text-slate-300">New Password</Label>
                <div className="relative mt-1.5">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <Input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-slate-950 border-slate-800 pl-10 text-gray-900 py-5 rounded-xl"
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
                    className="bg-slate-950 border-slate-800 pl-10 text-gray-900 py-5 rounded-xl"
                  />
                </div>
              </div>

              <Button type="submit" disabled={loading} className="w-full bg-gray-900 hover:bg-black text-white font-bold py-5 rounded-xl">
                {loading ? "Updating..." : "Save Password & Login"}
              </Button>

              <div className="text-center pt-2">
                <Link to="/Login" className="inline-flex items-center text-xs text-slate-400 hover:text-gray-900">
                  <ArrowLeft className="w-3.5 h-3.5 mr-1" /> Back to Login
                </Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
