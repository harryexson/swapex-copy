import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Mail, Lock, Eye, EyeOff, AlertCircle, Loader2, User, Sparkles, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { SWAPEX_LOGO_URL, BRAND_NAME } from "../components/brand/Logo";
import { INITIAL_USERS } from "@/api/mockData";
import { toast } from "sonner";

export default function LoginPage() {
  const { login, loginWithDemoUser, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const query = new URLSearchParams(location.search);
  const redirectTarget = query.get("redirect") || "/Dashboard";

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login(identifier, password, rememberMe);
      toast.success("Welcome back to SwapeX!");
      navigate(redirectTarget);
    } catch (err) {
      setError(err.message || "Failed to sign in. Please verify your email/username and password.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = (demoUser) => {
    loginWithDemoUser(demoUser);
    toast.success(`Logged in as ${demoUser.full_name} (${demoUser.membership_plan})`);
    navigate(redirectTarget);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 selection:bg-amber-400 selection:text-gray-900">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        {/* Brand Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-3 group">
            <img
              src={SWAPEX_LOGO_URL}
              alt={BRAND_NAME}
              className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 p-2 group-hover:border-amber-400 transition-colors"
            />
            <span className="text-2xl font-black text-gray-900 tracking-wide">{BRAND_NAME}</span>
          </Link>
          <h1 className="text-2xl font-extrabold text-gray-900">Sign In to Your Garage</h1>
          <p className="text-slate-400 text-xs mt-1">Access verified swaps, sales, escrow agreements, and messages.</p>
        </div>

        {/* Quick Demo Switcher — local development only, never rendered in a production build */}
        {import.meta.env.DEV && (
          <div className="mb-6 bg-slate-900/80 border border-slate-800 p-4 rounded-2xl">
            <div className="flex items-center gap-2 mb-2.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-xs font-bold text-gray-900 uppercase tracking-wider">Quick Demo 1-Click Login (Dev Only)</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {INITIAL_USERS.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleDemoLogin(u)}
                  className="text-left p-2.5 bg-slate-950/80 hover:bg-amber-400/10 border border-slate-800 hover:border-amber-400/40 rounded-xl transition-all"
                >
                  <p className="text-xs font-bold text-gray-900 truncate">{u.full_name}</p>
                  <p className="text-[10px] text-amber-500 font-medium truncate">{u.membership_plan}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Login Card */}
        <Card className="bg-slate-900/90 border-slate-800 text-slate-100 rounded-3xl shadow-2xl backdrop-blur-xl">
          <CardContent className="p-8">
            {error && (
              <Alert variant="destructive" className="mb-6 bg-red-950/60 border-red-800 text-red-300">
                <AlertCircle className="w-4 h-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label className="text-xs font-semibold text-slate-300">Email Address or Username</Label>
                <div className="relative mt-1.5">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <Input
                    type="text"
                    required
                    placeholder="email@swapex.com or username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    className="bg-slate-950 border-slate-800 pl-10 text-gray-900 py-5 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <Label className="text-xs font-semibold text-slate-300">Password</Label>
                <div className="relative mt-1.5">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-slate-950 border-slate-800 pl-10 pr-10 text-gray-900 py-5 rounded-xl"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center gap-2 text-slate-400 cursor-pointer">
                  <Checkbox 
                    checked={rememberMe} 
                    onCheckedChange={setRememberMe}
                    className="border-slate-700 data-[state=checked]:bg-gray-900 data-[state=checked]:text-white" 
                  />
                  <span>Remember Me</span>
                </label>

                <Link to="/ForgotPassword" className="text-amber-500 hover:underline font-semibold">
                  Forgot Password?
                </Link>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gray-900 hover:bg-black text-white font-bold py-6 rounded-xl text-base shadow-lg shadow-gray-900/20"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign In to SwapeX"}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t border-slate-800 text-center">
              <p className="text-xs text-slate-400">
                New to SwapeX?{" "}
                <Link to="/FreeTrial" className="text-amber-500 hover:underline font-bold">
                  Start 14-Day Free Trial
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Terms footer */}
        <p className="text-center text-xs text-slate-500 mt-6">
          Protected by bonded escrow & VinAudit vehicle verification.
        </p>
      </motion.div>
    </div>
  );
}
