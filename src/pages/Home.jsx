import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SWAPEX_LOGO_URL, BRAND_NAME } from "../components/brand/Logo";
import {
  ArrowRight,
  Car,
  Star,
  Shield,
  FileText,
  Sparkles,
  CheckCircle,
  Users,
  TrendingUp,
  MessageSquare,
  Zap,
  Heart,
  DollarSign,
  Repeat,
  Scale,
  Calculator,
  HelpCircle,
  Menu,
  X,
  Quote,
  MapPin,
  Fuel,
  Gauge
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/AuthContext";

const TRUST_AVATARS = [
  "https://images.unsplash.com/photo-1633332755192-727a05c4013d?w=100&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=100&auto=format&fit=crop&q=60",
  "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?w=100&auto=format&fit=crop&q=60",
];

export default function HomePage() {
  const { user } = useAuth();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { title: "About Us", url: "/About" },
    { title: "Exchange Cars", url: "/Browse" },
    { title: "Marketplace", url: "/MarketplaceBrowse" },
    { title: "Financing", url: "/FinancingTools" },
    { title: "Compare", url: "/CompareVehicles" },
    { title: "Pricing", url: "/Pricing" },
  ];

  const features = [
    {
      icon: Shield,
      title: "VinAudit Verified",
      description: "Every listed vehicle is screened for clean titles, lien releases, and verified ownership."
    },
    {
      icon: FileText,
      title: "DMV Legal Protection",
      description: "Automated digital swap agreements and bills of sale generated for state DMV compliance."
    },
    {
      icon: Sparkles,
      title: "AI-Powered Parity Matching",
      description: "Smart algorithms match your vehicle with ideal trading partners and calculate fair cash differences."
    },
    {
      icon: MessageSquare,
      title: "Encrypted Deal Chat",
      description: "Built-in real-time messaging with vehicle sharing, offer counters, and inspection report uploads."
    },
    {
      icon: DollarSign,
      title: "Bonded Stripe Escrow",
      description: "Funds and boot payments are safely held in bonded escrow until physical handoff is approved."
    },
    {
      icon: Users,
      title: "Verified Community",
      description: "Multi-factor authentication, trader badges, and verified buyer/seller reviews protect transactions."
    }
  ];

  const howItWorks = [
    {
      step: "01",
      title: "List Your Vehicle",
      description: "Create a detailed vehicle card with specs, photos, and desired swap targets."
    },
    {
      step: "02",
      title: "Find or Get Matched",
      description: "Browse curated swaps or let our AI compatibility engine suggest even-value trades."
    },
    {
      step: "03",
      title: "Agree on Cash Parity",
      description: "Negotiate securely and lock in escrow funds for any cash difference."
    },
    {
      step: "04",
      title: "Sign & Swap",
      description: "Sign digital legal contracts and execute key exchange or door-to-door enclosed transport."
    }
  ];

  const stats = [
    { value: "10K+", label: "Verified Traders" },
    { value: "$45M+", label: "Swapped Value" },
    { value: "3,200+", label: "Completed Deals" },
    { value: "4.95★", label: "Community Rating" }
  ];

  const testimonials = [
    {
      quote: "I swapped my 911 for a McLaren 720S in nine days flat. The escrow and digital bill of sale made it feel safer than a dealership trade-in.",
      name: "Marcus D.",
      role: "Verified Trader · 3 completed swaps",
    },
    {
      quote: "Listed my truck on the marketplace side and had a financed offer within 48 hours. Having both swap and sale in one app is the whole point.",
      name: "Priya S.",
      role: "Marketplace Seller",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-gray-900 selection:bg-amber-400 selection:text-white">
      {/* Navigation Header */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/90 backdrop-blur-md border-b border-gray-200 py-3 shadow-xl'
          : 'bg-transparent py-5'
      }`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 group">
            <img src={SWAPEX_LOGO_URL} alt={BRAND_NAME} className="w-10 h-10 rounded-xl bg-white border border-gray-200 p-1.5 group-hover:border-amber-500 transition-colors" />
            <span className="text-2xl font-black text-gray-900 tracking-wide">{BRAND_NAME}</span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-1 bg-gray-50 border border-gray-200 p-1.5 rounded-full backdrop-blur-md">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.url;
              return (
                <Link
                  key={link.title}
                  to={link.url}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-amber-400 text-gray-900 shadow-md'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  {link.title}
                </Link>
              );
            })}
          </div>

          {/* Header Action Buttons */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <Link to="/Dashboard">
                <Button className="bg-amber-400 hover:bg-amber-600 text-gray-900 font-bold px-5 py-2.5 rounded-xl shadow-md shadow-amber-500/20">
                  Enter Dashboard <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/Login">
                  <Button variant="ghost" className="text-gray-600 hover:text-gray-900 text-xs font-semibold px-4">
                    Sign In
                  </Button>
                </Link>
                <Link to="/FreeTrial">
                  <Button className="bg-amber-400 hover:bg-amber-600 text-gray-900 font-bold text-xs px-5 py-2.5 rounded-xl shadow-md shadow-amber-500/20">
                    Start Free Trial
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:text-gray-900"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="lg:hidden bg-white border-b border-gray-200 px-6 py-6 space-y-3"
            >
              {navLinks.map((link) => (
                <Link
                  key={link.title}
                  to={link.url}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-semibold text-gray-600 hover:text-amber-400"
                >
                  {link.title}
                </Link>
              ))}
              <div className="pt-4 border-t border-gray-200 flex flex-col gap-2">
                <Link to="/Login" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full border-gray-200 text-gray-900">Sign In</Button>
                </Link>
                <Link to="/FreeTrial" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full bg-amber-400 text-gray-900 font-bold">Start 14-Day Free Trial</Button>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden bg-gradient-to-b from-white via-gray-50 to-white">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-amber-400/10 rounded-full blur-[140px] pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Social proof bar */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-center gap-3 mb-10"
          >
            <div className="flex -space-x-3">
              {TRUST_AVATARS.map((src, i) => (
                <Avatar key={i} className="w-8 h-8 border-2 border-white ring-1 ring-gray-200">
                  <AvatarImage src={src} alt="Verified trader" />
                  <AvatarFallback className="bg-gray-100 text-gray-600 text-[10px]">SX</AvatarFallback>
                </Avatar>
              ))}
            </div>
            <p className="text-xs sm:text-sm text-gray-500 font-medium">
              <span className="text-gray-900 font-bold">Trusted by 10,000+</span> verified traders &amp; sellers
            </p>
            <div className="hidden sm:flex items-center gap-1 ml-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              ))}
              <span className="text-xs text-gray-500 ml-1">4.95</span>
            </div>
          </motion.div>

          <div className="grid lg:grid-cols-12 gap-12 items-center">

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-amber-400/10 border border-amber-500/20 rounded-full text-amber-400 text-xs font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                The Premier Vehicle Swap & Marketplace Network
              </div>

              <h1 className="text-4xl sm:text-6xl font-black text-gray-900 leading-[1.1] tracking-tight">
                Trade, Swap & Sell Vehicles{" "}
                <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 bg-clip-text text-transparent">
                  Without Dealership Tax
                </span>
              </h1>

              <p className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-2xl">
                The certified dual platform where vehicle collectors and private owners swap cars peer-to-peer with AI parity calculations, VinAudit verified titles, and bonded Stripe escrow.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <Link to="/Browse">
                  <Button size="lg" className="w-full sm:w-auto bg-amber-400 hover:bg-amber-600 text-gray-900 font-extrabold px-8 py-6 rounded-2xl shadow-xl shadow-amber-500/20 text-base">
                    <Repeat className="w-5 h-5 mr-2" />
                    Browse Exchange Swaps
                  </Button>
                </Link>

                <Link to="/MarketplaceBrowse">
                  <Button size="lg" variant="outline" className="w-full sm:w-auto border-gray-300 bg-white hover:bg-gray-100 text-gray-900 font-bold px-8 py-6 rounded-2xl text-base">
                    <Star className="w-5 h-5 mr-2 text-amber-400" />
                    Explore Marketplace
                  </Button>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-6 pt-4 text-xs font-medium text-gray-500">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  No Dealership Markup
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  14-Day Free Access
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  Bonded Escrow Protected
                </div>
              </div>
            </motion.div>

            {/* Hero Visual Showcase — app-mockup style stacked cards */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="lg:col-span-5 relative h-[420px] hidden sm:block"
            >
              {/* Background marketplace card */}
              <div className="absolute top-4 right-0 w-[78%] p-3 bg-white border border-gray-200 rounded-3xl shadow-2xl rotate-[4deg] opacity-90">
                <img
                  src="https://images.unsplash.com/photo-1555215695-3004980ad54e?w=700&auto=format&fit=crop&q=80"
                  alt="Marketplace listing"
                  className="rounded-2xl w-full h-40 object-cover"
                />
                <div className="mt-3 px-1">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-gray-900 text-sm">2023 Ford F-150 Raptor</h4>
                    <span className="text-amber-400 font-black text-sm">$68,900</span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-[10px] text-gray-500">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> Austin, TX</span>
                    <span className="flex items-center gap-1"><Gauge className="w-3 h-3" /> 12,400 mi</span>
                  </div>
                </div>
              </div>

              {/* Foreground swap match card */}
              <div className="absolute bottom-0 left-0 w-[85%] p-3 bg-gradient-to-br from-slate-800/90 via-slate-900/95 to-slate-950 border border-gray-200 rounded-3xl shadow-2xl -rotate-[3deg]">
                <img
                  src="https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=900&auto=format&fit=crop&q=80"
                  alt="Porsche 911 Turbo S"
                  className="rounded-2xl w-full h-[220px] object-cover"
                />
                <div className="absolute top-6 left-6 flex gap-2">
                  <Badge className="bg-white/90 backdrop-blur-md text-amber-400 font-bold border-amber-500/30">
                    🔄 Live Swap Match
                  </Badge>
                  <Badge className="bg-emerald-500 text-white font-bold border-none">
                    Verified
                  </Badge>
                </div>

                <div className="p-4 bg-white/95 border border-gray-200 rounded-2xl mt-3 flex items-center justify-between">
                  <div>
                    <h3 className="font-extrabold text-white text-base">2025 Porsche 911 Turbo S</h3>
                    <p className="text-xs text-gray-500">Targeting: Ferrari F8 / McLaren 720S</p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-gray-400 font-bold uppercase block">Est. Parity</span>
                    <span className="text-lg font-black text-amber-400">$195,000</span>
                  </div>
                </div>
              </div>

              {/* Floating chat bubble */}
              <motion.div
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5, delay: 0.6 }}
                className="absolute top-0 -right-4 bg-white text-slate-900 rounded-2xl rounded-tr-sm px-4 py-2.5 shadow-2xl text-xs font-semibold max-w-[180px]"
              >
                "Deal confirmed — escrow released 🎉"
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Counter Section */}
      <section className="py-14 bg-gray-50 border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl sm:text-4xl font-black text-gray-900 mb-1">{stat.value}</div>
                <div className="text-xs text-gray-500 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dual Platform Concept */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Badge className="bg-amber-400/10 text-amber-400 border-amber-500/20 mb-3">Two Platforms In One</Badge>
          <h2 className="text-3xl sm:text-4xl font-black text-gray-900">Engineered for Both Swaps and Direct Sales</h2>
          <p className="text-gray-500 text-sm mt-2">Whether you want to trade your car with cash difference or sell outright at top dollar.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Exchange Card */}
          <Card className="bg-white border-gray-200 shadow-sm p-8 rounded-3xl relative overflow-hidden group hover:border-amber-500/50 transition-all">
            <div className="w-14 h-14 bg-amber-400/10 text-amber-400 rounded-2xl flex items-center justify-center mb-6 border border-amber-500/20">
              <Repeat className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Vehicle Exchange Marketplace</h3>
            <p className="text-gray-500 text-sm leading-relaxed mb-6">
              Trade your vehicle directly for another with automated parity calculations. Pay or receive the cash difference through our secure escrow without taking on new vehicle loans.
            </p>
            <Link to="/Browse">
              <Button className="bg-amber-400 hover:bg-amber-600 text-gray-900 font-bold rounded-xl text-xs">
                Explore Exchange Cars <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
          </Card>

          {/* Marketplace Card */}
          <Card className="bg-white border-gray-200 shadow-sm p-8 rounded-3xl relative overflow-hidden group hover:border-amber-500/50 transition-all">
            <div className="w-14 h-14 bg-amber-400/10 text-amber-400 rounded-2xl flex items-center justify-center mb-6 border border-amber-500/20">
              <Star className="w-7 h-7" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Premium Direct Marketplace</h3>
            <p className="text-gray-500 text-sm leading-relaxed mb-6">
              Sell your car outright to verified buyers nationwide. Includes instant financing calculators, integrated lender pre-approvals, and verified dealer listings.
            </p>
            <Link to="/MarketplaceBrowse">
              <Button className="bg-amber-400 hover:bg-amber-600 text-gray-900 font-bold rounded-xl text-xs">
                Browse Marketplace <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>
          </Card>
        </div>
      </section>

      {/* How It Works Steps */}
      <section className="py-20 px-6 bg-gray-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">How SwapeX Works</h2>
            <p className="text-gray-500 text-sm">Four clear steps from listing to keys in hand.</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {howItWorks.map((item, idx) => (
              <div key={idx} className="p-6 bg-white border border-gray-200 rounded-2xl">
                <span className="text-3xl font-black text-gray-200 block mb-3">{item.step}</span>
                <h4 className="font-bold text-gray-900 text-base mb-2">{item.title}</h4>
                <p className="text-xs text-gray-500 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Badge className="bg-emerald-500/10 text-emerald-400 border-emerald-500/20 mb-3">Institutional Trust</Badge>
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">Why Automotive Enthusiasts Choose SwapeX</h2>
          <p className="text-gray-500 text-sm">Every capability built for high security, transparent valuations, and smooth digital execution.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div key={idx} className="p-6 bg-white border border-gray-200 rounded-2xl">
                <div className="w-12 h-12 bg-amber-400/10 text-amber-400 rounded-xl flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-gray-900 text-base mb-2">{feat.title}</h4>
                <p className="text-xs text-gray-500 leading-relaxed">{feat.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6 bg-gray-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <Badge className="bg-amber-400/10 text-amber-400 border-amber-500/20 mb-3">Real Trades, Real Traders</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900">Loved By Collectors & Everyday Sellers</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {testimonials.map((t, idx) => (
              <Card key={idx} className="bg-white border-gray-200 p-8 rounded-3xl relative">
                <Quote className="w-8 h-8 text-amber-500/30 mb-4" />
                <p className="text-gray-800 text-base leading-relaxed mb-6">"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <Avatar className="w-10 h-10">
                    <AvatarFallback className="bg-amber-400/10 text-amber-400 font-bold">
                      {t.name.split(" ").map(n => n[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{t.name}</p>
                    <p className="text-xs text-gray-500">{t.role}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-gray-900 text-center">
        <div className="max-w-4xl mx-auto space-y-6">
          <h2 className="text-3xl sm:text-5xl font-black">Ready to Swap or Sell Your Vehicle?</h2>
          <p className="text-base sm:text-lg font-medium text-slate-900/80 max-w-2xl mx-auto">
            Join the verified car exchange community today. Start your 14-day free trial with zero credit card required.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Link to="/FreeTrial">
              <Button size="lg" className="bg-gray-900 hover:bg-gray-800 text-white font-extrabold px-8 py-6 rounded-xl text-base shadow-2xl">
                Start 14-Day Free Trial
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <Link to="/Pricing">
              <Button size="lg" variant="outline" className="border-slate-950/30 text-gray-900 hover:bg-white/20 font-bold px-8 py-6 rounded-xl text-base">
                View Pricing Plans
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Public Footer */}
      <footer className="bg-white border-t border-gray-200 text-gray-500 py-12 px-6 pb-24 sm:pb-12">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-8 mb-8">
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-3">
              <img src={SWAPEX_LOGO_URL} alt={BRAND_NAME} className="w-8 h-8 rounded-lg bg-white p-1 border border-gray-200" />
              <span className="text-xl font-bold text-gray-900">{BRAND_NAME}</span>
            </div>
            <p className="text-xs text-gray-500 max-w-md">
              The premier platform for verified vehicle swaps, marketplace transactions, and AI-driven trade valuations.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 text-sm mb-3">Platform Navigation</h4>
            <div className="space-y-2 text-xs">
              <div><Link to="/About" className="hover:text-amber-400">About Us</Link></div>
              <div><Link to="/Browse" className="hover:text-amber-400">Exchange Cars</Link></div>
              <div><Link to="/MarketplaceBrowse" className="hover:text-amber-400">Marketplace</Link></div>
              <div><Link to="/FinancingTools" className="hover:text-amber-400">Financing Calculator</Link></div>
              <div><Link to="/CompareVehicles" className="hover:text-amber-400">Compare Vehicles</Link></div>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-gray-900 text-sm mb-3">Legal & Security</h4>
            <div className="space-y-2 text-xs">
              <div><Link to="/TermsOfService" className="hover:text-amber-400">Terms of Service</Link></div>
              <div><Link to="/Pricing" className="hover:text-amber-400">Membership Tiers</Link></div>
              <div><Link to="/About" className="hover:text-amber-400">Trust & Safety</Link></div>
              <div><Link to="/Login" className="hover:text-amber-400">Member Sign In</Link></div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 border-t border-gray-200 text-center text-xs text-gray-400">
          © 2025 {BRAND_NAME}. All rights reserved. Registered automotive exchange network.
        </div>
      </footer>

      {/* Sticky mobile conversion bar */}
      {!user && (
        <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-gray-200 px-4 py-3 flex items-center gap-3">
          <Link to="/Login" className="flex-1">
            <Button variant="outline" className="w-full border-gray-300 text-gray-900 text-xs font-bold">Sign In</Button>
          </Link>
          <Link to="/FreeTrial" className="flex-1">
            <Button className="w-full bg-amber-400 hover:bg-amber-600 text-gray-900 text-xs font-bold">Start Free Trial</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
