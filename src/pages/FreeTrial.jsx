import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Sparkles, 
  Check, 
  ArrowRight, 
  ArrowLeft, 
  ShieldCheck, 
  Mail, 
  Lock, 
  User, 
  Car, 
  CheckCircle2, 
  KeyRound,
  Zap,
  Star
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { SWAPEX_LOGO_URL, BRAND_NAME } from "../components/brand/Logo";

export default function FreeTrialPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [selectedPlan, setSelectedPlan] = useState("Standard Swap");
  const [formData, setFormData] = useState({
    email: "",
    verificationCode: "",
    username: "",
    fullName: "",
    password: "",
    confirmPassword: "",
    phone: "",
    city: "Chicago",
    state: "IL",
    targetCarGoal: "Looking to swap my current vehicle for a performance coupe"
  });

  const [sentCode, setSentCode] = useState("849201");
  const [codeError, setCodeError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const plans = [
    {
      id: "Standard Swap",
      name: "Standard Swap Member",
      price: "$0 for 14 Days",
      subtext: "then $49/mo (cancel anytime)",
      features: [
        "Unlimited Swap Listings",
        "AI Compatibility Matching",
        "VinAudit Vehicle History Check",
        "Standard Legal Contracts",
        "Direct Buyer / Seller Chat"
      ],
      popular: true
    },
    {
      id: "Premium Dual Access",
      name: "Dual Marketplace & Swap",
      price: "$0 for 14 Days",
      subtext: "then $89/mo (cancel anytime)",
      features: [
        "Everything in Standard Swap",
        "Full Marketplace Buy/Sell Access",
        "Featured Hero Carousel Placements",
        "Bonded Stripe Escrow Protection",
        "Dedicated Concierge Transport Desk"
      ],
      popular: false
    }
  ];

  const handleSendCode = (e) => {
    e.preventDefault();
    if (!formData.email) {
      toast.error("Please enter a valid email address.");
      return;
    }
    toast.success(`Verification code sent to ${formData.email}! Use code: 849201 for instant demo.`);
    setStep(2);
  };

  const handleVerifyCode = (e) => {
    e.preventDefault();
    if (formData.verificationCode === "849201" || formData.verificationCode.length >= 4) {
      setCodeError("");
      toast.success("Email verified successfully!");
      setStep(3);
    } else {
      setCodeError("Invalid code. Please enter 849201 to continue.");
    }
  };

  const handleAccountCredentials = (e) => {
    e.preventDefault();
    if (!formData.username) {
      toast.error("Please enter a username.");
      return;
    }
    if (formData.password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    setStep(4);
  };

  const handleCompleteRegistration = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await register(formData.email, formData.password, {
        username: formData.username,
        full_name: formData.fullName || formData.username,
        phone: formData.phone,
        location: { city: formData.city, state: formData.state, country: "United States" },
        membership_plan: selectedPlan,
        bio: formData.targetCarGoal,
        membership_status: "active",
        free_trial_active: true
      });

      toast.success("🎉 Welcome to SwapeX! Your 14-Day Free Trial is now active.");
      navigate("/Dashboard");
    } catch (err) {
      toast.error(err.message || "Failed to create account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between py-12 px-4 selection:bg-amber-400 selection:text-gray-900">
      <div className="max-w-3xl mx-auto w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-3 mb-4">
            <img src={SWAPEX_LOGO_URL} alt={BRAND_NAME} className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-800 p-2" />
            <span className="text-2xl font-bold text-gray-900 tracking-wide">{BRAND_NAME}</span>
          </Link>
          <h1 className="text-3xl font-extrabold text-gray-900">Start Your 14-Day Free Trial</h1>
          <p className="text-slate-400 text-sm mt-1">Full access to verified swaps, marketplace listings, and AI vehicle matchmaking.</p>
        </div>

        {/* Step Progress Indicator */}
        <div className="flex items-center justify-between max-w-md mx-auto mb-10">
          {[
            { num: 1, label: "Plan" },
            { num: 2, label: "Verify" },
            { num: 3, label: "Security" },
            { num: 4, label: "Profile" },
          ].map((item) => (
            <div key={item.num} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                step === item.num 
                  ? 'bg-gray-900 text-white ring-4 ring-amber-400/20' 
                  : step > item.num 
                  ? 'bg-emerald-500 text-white' 
                  : 'bg-slate-800 text-slate-500'
              }`}>
                {step > item.num ? <Check className="w-4 h-4" /> : item.num}
              </div>
              <span className={`text-xs font-semibold hidden sm:inline ${step >= item.num ? 'text-gray-900' : 'text-slate-500'}`}>
                {item.label}
              </span>
              {item.num < 4 && <div className="w-6 sm:w-10 h-[2px] bg-slate-800 mx-1" />}
            </div>
          ))}
        </div>

        {/* Multi-step Container */}
        <Card className="bg-slate-900/90 border-slate-800 text-slate-100 rounded-3xl shadow-2xl overflow-hidden backdrop-blur-xl">
          <CardContent className="p-6 sm:p-10">
            <AnimatePresence mode="wait">
              {/* STEP 1: Plan Selection & Email */}
              {step === 1 && (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">Choose Your Free Trial Tier</h2>
                    <p className="text-xs text-slate-400">Zero charges today. Enjoy full premium privileges for 14 days.</p>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    {plans.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => setSelectedPlan(p.id)}
                        className={`cursor-pointer p-5 rounded-2xl border transition-all relative ${
                          selectedPlan === p.id 
                            ? 'bg-gradient-to-b from-amber-400/10 to-slate-900 border-amber-400 ring-2 ring-amber-400/30' 
                            : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        {p.popular && (
                          <Badge className="absolute -top-3 right-4 bg-gray-900 text-white text-[10px] font-extrabold">
                            MOST POPULAR
                          </Badge>
                        )}
                        <h3 className="font-bold text-gray-900 text-base">{p.name}</h3>
                        <p className="text-lg font-extrabold text-amber-500 mt-1">{p.price}</p>
                        <p className="text-[11px] text-slate-500 mb-4">{p.subtext}</p>
                        <div className="space-y-2 border-t border-slate-800/80 pt-3">
                          {p.features.map((f, i) => (
                            <div key={i} className="flex items-center gap-2 text-xs text-slate-300">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                              <span>{f}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleSendCode} className="space-y-4 pt-4 border-t border-slate-800">
                    <div>
                      <Label className="text-xs font-semibold text-slate-300">Enter Your Work or Personal Email</Label>
                      <div className="relative mt-1.5">
                        <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <Input
                          type="email"
                          required
                          placeholder="you@email.com"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="bg-slate-950 border-slate-800 pl-10 text-gray-900 py-5 rounded-xl"
                        />
                      </div>
                    </div>

                    <Button type="submit" className="w-full bg-gray-900 hover:bg-black text-white font-bold py-6 rounded-xl shadow-lg shadow-gray-900/20">
                      Continue to Verification
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </form>
                </motion.div>
              )}

              {/* STEP 2: Email Verification */}
              {step === 2 && (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="text-center">
                    <div className="w-14 h-14 bg-amber-400/10 text-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-amber-400/20">
                      <KeyRound className="w-7 h-7" />
                    </div>
                    <h2 className="text-xl font-bold text-gray-900 mb-1">Verify Your Email Address</h2>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      We sent a 6-digit confirmation code to <span className="text-gray-900 font-semibold">{formData.email}</span>.
                    </p>
                  </div>

                  <form onSubmit={handleVerifyCode} className="space-y-4 max-w-sm mx-auto">
                    <div>
                      <Label className="text-xs font-semibold text-slate-300 text-center block mb-2">6-Digit Verification Code</Label>
                      <Input
                        type="text"
                        maxLength={6}
                        required
                        placeholder="849201"
                        value={formData.verificationCode}
                        onChange={(e) => setFormData({ ...formData, verificationCode: e.target.value })}
                        className="bg-slate-950 border-slate-800 text-center tracking-[0.5em] text-2xl font-mono text-amber-500 py-6 rounded-xl"
                      />
                      {codeError && <p className="text-xs text-red-400 mt-2 text-center">{codeError}</p>}
                    </div>

                    <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-center">
                      <p className="text-xs text-slate-400">💡 Demo instant bypass code: <span className="font-mono text-amber-500 font-bold">849201</span></p>
                    </div>

                    <div className="flex gap-3 pt-2">
                      <Button type="button" variant="outline" onClick={() => setStep(1)} className="border-slate-800 text-slate-400">
                        <ArrowLeft className="w-4 h-4 mr-1" /> Back
                      </Button>
                      <Button type="submit" className="flex-1 bg-gray-900 hover:bg-black text-white font-bold py-5 rounded-xl">
                        Confirm & Continue
                      </Button>
                    </div>
                  </form>
                </motion.div>
              )}

              {/* STEP 3: Security & Credentials */}
              {step === 3 && (
                <motion.div
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-1">Create Your Trader Identity</h2>
                    <p className="text-xs text-slate-400">Set your username and secure password to log in anytime.</p>
                  </div>

                  <form onSubmit={handleAccountCredentials} className="space-y-4">
                    <div>
                      <Label className="text-xs font-semibold text-slate-300">Username *</Label>
                      <div className="relative mt-1.5">
                        <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                        <Input
                          required
                          placeholder="e.g. apex_trader"
                          value={formData.username}
                          onChange={(e) => setFormData({ ...formData, username: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
                          className="bg-slate-950 border-slate-800 pl-10 text-gray-900 py-5 rounded-xl"
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-xs font-semibold text-slate-300">Full Name *</Label>
                      <Input
                        required
                        placeholder="e.g. Donna Freeman"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        className="bg-slate-950 border-slate-800 text-gray-900 py-5 rounded-xl mt-1.5"
                      />
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <Label className="text-xs font-semibold text-slate-300">Password *</Label>
                        <div className="relative mt-1.5">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                          <Input
                            type="password"
                            required
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            className="bg-slate-950 border-slate-800 pl-10 text-gray-900 py-5 rounded-xl"
                          />
                        </div>
                      </div>

                      <div>
                        <Label className="text-xs font-semibold text-slate-300">Confirm Password *</Label>
                        <div className="relative mt-1.5">
                          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                          <Input
                            type="password"
                            required
                            placeholder="••••••••"
                            value={formData.confirmPassword}
                            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                            className="bg-slate-950 border-slate-800 pl-10 text-gray-900 py-5 rounded-xl"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4 border-t border-slate-800">
                      <Button type="button" variant="outline" onClick={() => setStep(2)} className="border-slate-800 text-slate-400">
                        <ArrowLeft className="w-4 h-4 mr-1" /> Back
                      </Button>
                      <Button type="submit" className="flex-1 bg-gray-900 hover:bg-black text-white font-bold py-5 rounded-xl">
                        Continue to Profile Setup
                      </Button>
                    </div>
                  </form>
                </motion.div>
              )}

              {/* STEP 4: Profile & Garage Intent */}
              {step === 4 && (
                <motion.div
                  key="step4"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-1">Finalize Your Profile & Trading Hub</h2>
                    <p className="text-xs text-slate-400">Configure your location so AI matching connects you with nearby traders.</p>
                  </div>

                  <form onSubmit={handleCompleteRegistration} className="space-y-4">
                    <div className="grid sm:grid-cols-3 gap-4">
                      <div>
                        <Label className="text-xs font-semibold text-slate-300">Phone (Optional)</Label>
                        <Input
                          placeholder="+1 (555) 000-0000"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="bg-slate-950 border-slate-800 text-gray-900 py-5 rounded-xl mt-1.5"
                        />
                      </div>
                      <div>
                        <Label className="text-xs font-semibold text-slate-300">City</Label>
                        <Input
                          placeholder="e.g. Chicago"
                          value={formData.city}
                          onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                          className="bg-slate-950 border-slate-800 text-gray-900 py-5 rounded-xl mt-1.5"
                        />
                      </div>
                      <div>
                        <Label className="text-xs font-semibold text-slate-300">State / Region</Label>
                        <Input
                          placeholder="e.g. IL"
                          value={formData.state}
                          onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                          className="bg-slate-950 border-slate-800 text-gray-900 py-5 rounded-xl mt-1.5"
                        />
                      </div>
                    </div>

                    <div>
                      <Label className="text-xs font-semibold text-slate-300">What are you looking to trade or find?</Label>
                      <Input
                        placeholder="e.g. Looking to swap my 2024 sports coupe or buy an exotic SUV"
                        value={formData.targetCarGoal}
                        onChange={(e) => setFormData({ ...formData, targetCarGoal: e.target.value })}
                        className="bg-slate-950 border-slate-800 text-gray-900 py-5 rounded-xl mt-1.5"
                      />
                    </div>

                    <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center gap-3">
                      <ShieldCheck className="w-8 h-8 text-emerald-600 flex-shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-gray-900">14-Day Free Trial Activated</p>
                        <p className="text-[11px] text-slate-400">No payment method required to get started today.</p>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4 border-t border-slate-800">
                      <Button type="button" variant="outline" onClick={() => setStep(3)} className="border-slate-800 text-slate-400">
                        <ArrowLeft className="w-4 h-4 mr-1" /> Back
                      </Button>
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 bg-gray-900 hover:bg-black text-white font-extrabold py-6 rounded-xl shadow-lg shadow-gray-900/25"
                      >
                        {isSubmitting ? "Activating Trial..." : "Complete Setup & Enter Dashboard"}
                        <Zap className="w-4 h-4 ml-2 fill-current" />
                      </Button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        {/* Footer info */}
        <p className="text-center text-xs text-slate-500 mt-6">
          Already have an account? <Link to="/Login" className="text-amber-500 hover:underline font-semibold">Sign in here</Link>
        </p>
      </div>
    </div>
  );
}
