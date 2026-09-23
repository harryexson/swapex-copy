import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { SWAPEX_LOGO_URL, BRAND_NAME } from "../components/brand/Logo";
import {
  ArrowRight,
  ArrowUpRight,
  Shield,
  FileText,
  Sparkles,
  Zap,
  Star,
  Menu,
  X,
  Play,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Facebook,
  Twitter,
  Instagram,
  Youtube
} from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/AuthContext";

export default function HomePage() {
  const { user } = useAuth();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { title: "Exchange Cars", url: "/Browse" },
    { title: "Marketplace", url: "/MarketplaceBrowse" },
    { title: "Financing", url: "/FinancingTools" },
    { title: "Compare", url: "/CompareVehicles" },
    { title: "Pricing", url: "/Pricing" },
  ];

  const featureBar = [
    { icon: Shield, title: "VinAudit Verified", description: "Clean titles, guaranteed." },
    { icon: Zap, title: "AI Parity Match", description: "Fair trades, instantly." },
    { icon: FileText, title: "Legal Contracts", description: "DMV-ready paperwork." },
    { icon: Sparkles, title: "Bonded Escrow", description: "Your funds, protected." },
  ];

  const vehicles = [
    {
      badge: "Swap",
      name: "2024 Porsche 911 Turbo S",
      spec: "3.8L Twin-Turbo · Automatic",
      rating: "4.9",
      reviews: 214,
      price: "$195,000",
      mileage: "3,800 mi",
    },
    {
      badge: "Sale",
      name: "2025 Mercedes-AMG G63",
      spec: "4.0L V8 Biturbo · Automatic",
      rating: "4.8",
      reviews: 168,
      price: "$215,000",
      mileage: "1,800 mi",
    },
    {
      badge: "Swap",
      name: "2024 Nissan GT-R Nismo",
      spec: "3.8L V6 Twin-Turbo · Automatic",
      rating: "4.9",
      reviews: 301,
      price: "$135,000",
      mileage: "8,200 mi",
    },
    {
      badge: "Sale",
      name: "2024 Range Rover Sport",
      spec: "3.0L I6 · Automatic",
      rating: "4.7",
      reviews: 122,
      price: "$85,000",
      mileage: "5,400 mi",
    },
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
    {
      quote: "AI parity matching found me a trade I never would have searched for myself. Saved me from a $12K dealership markup.",
      name: "Alex R.",
      role: "Verified Trader · 5 completed swaps",
    },
  ];

  return (
    <div className="min-h-screen bg-white text-gray-900">
      {/* Navigation Header */}
      <nav className={`sticky top-0 left-0 right-0 z-50 transition-all duration-300 bg-white/90 backdrop-blur-md ${
        scrolled ? 'border-b border-gray-200 shadow-sm' : 'border-b border-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <img src={SWAPEX_LOGO_URL} alt={BRAND_NAME} className="w-8 h-8 rounded-lg object-contain" />
            <span className="text-xl font-extrabold text-gray-900 tracking-tight">{BRAND_NAME}</span>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.url;
              return (
                <Link
                  key={link.title}
                  to={link.url}
                  className={`text-sm font-semibold transition-colors ${
                    isActive ? 'text-amber-500' : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  {link.title}
                </Link>
              );
            })}
          </div>

          {/* Header Action Buttons */}
          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <Link to="/Dashboard">
                <Button className="bg-gray-900 hover:bg-black text-white font-bold px-6 py-2.5 rounded-full text-sm">
                  Enter Dashboard <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/Login" className="text-sm font-semibold text-gray-600 hover:text-gray-900">
                  Sign In
                </Link>
                <Link to="/FreeTrial">
                  <Button className="bg-amber-500 hover:bg-amber-600 text-gray-900 font-bold px-6 py-2.5 rounded-full text-sm shadow-sm">
                    Start Free Trial <ArrowRight className="w-4 h-4 ml-1.5" />
                  </Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg border border-gray-200 text-gray-600"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-gray-200 bg-white px-6 py-4 space-y-3">
            {navLinks.map((link) => (
              <Link key={link.title} to={link.url} className="block text-sm font-semibold text-gray-700" onClick={() => setMobileMenuOpen(false)}>
                {link.title}
              </Link>
            ))}
            <div className="pt-3 flex flex-col gap-2">
              <Link to="/Login" className="text-sm font-semibold text-gray-600">Sign In</Link>
              <Link to="/FreeTrial">
                <Button className="w-full bg-amber-500 hover:bg-amber-600 text-gray-900 font-bold rounded-full">Start Free Trial</Button>
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 pt-14 pb-10 grid lg:grid-cols-2 gap-10 items-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <p className="text-xs font-bold tracking-[0.2em] text-gray-500 uppercase mb-4">
              Zero Markup. Total Transparency.
            </p>
            <h1 className="text-5xl sm:text-6xl font-black text-gray-900 leading-[1.05] mb-6">
              Trade, Swap &amp;<br />
              <span className="text-amber-500">Sell Without</span><br />
              Dealership Tax
            </h1>
            <p className="text-base text-gray-500 max-w-md mb-8 leading-relaxed">
              The certified dual platform where collectors swap cars peer-to-peer with
              AI parity calculations, VinAudit verified titles, and bonded Stripe escrow.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link to="/Browse">
                <Button size="lg" className="bg-gray-900 hover:bg-black text-white font-bold px-7 py-6 rounded-full text-sm">
                  Browse Exchange Swaps <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link to="/MarketplaceBrowse" className="flex items-center gap-2 text-sm font-bold text-gray-700 hover:text-gray-900">
                <span className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center">
                  <Play className="w-3.5 h-3.5 fill-gray-900 text-gray-900" />
                </span>
                Explore Marketplace
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="absolute -bottom-6 -left-6 w-[92%] h-[92%] bg-amber-400 rounded-[40px] -z-10" />
            <p className="absolute -top-2 right-6 text-xs italic font-medium text-gray-500 z-10 hidden sm:block">
              Bonded escrow.<br />Verified titles.
            </p>
            <div className="relative rounded-[32px] overflow-hidden bg-gray-100 aspect-[4/3] flex items-center justify-center shadow-xl">
              <img
                src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1000&auto=format&fit=crop&q=80"
                alt="Featured vehicle"
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4 bg-white rounded-xl px-3 py-1.5 shadow-md text-xs font-bold text-gray-900">
                2025 Porsche 911 Turbo S
              </div>
              <div className="absolute bottom-4 right-4 bg-gray-900 text-white rounded-xl px-3 py-1.5 shadow-md text-xs font-bold">
                Est. Parity $195,000
              </div>
            </div>
          </motion.div>
        </div>

        {/* Feature Bar */}
        <div className="max-w-7xl mx-auto px-6 pb-16">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 border border-gray-200 rounded-3xl p-6">
            {featureBar.map((f) => (
              <div key={f.title} className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <f.icon className="w-4.5 h-4.5 text-gray-700" />
                </span>
                <div>
                  <p className="text-sm font-bold text-gray-900">{f.title}</p>
                  <p className="text-xs text-gray-500">{f.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vehicle Grid */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-amber-500 uppercase mb-2">Our Lineup</p>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900">Find Your Next Trade</h2>
            <p className="text-gray-500 mt-2 max-w-lg">From weekend exotics to daily drivers, browse verified listings ready to swap or buy direct.</p>
          </div>
          <Link to="/Browse">
            <Button variant="outline" className="rounded-full border-gray-300 font-bold text-sm">
              View All Listings <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {vehicles.map((v, idx) => (
            <div key={idx} className="bg-gray-50 rounded-3xl overflow-hidden group hover:shadow-lg transition-shadow">
              <div className="relative aspect-[4/3] bg-gray-200 overflow-hidden">
                <img
                  src={`https://images.unsplash.com/photo-${["1503376780353-7e6692767b70","1555215695-3004980ad54e","1552519507-da3b142c6e3d","1519641471654-76ce0107ad1b"][idx]}?w=600&auto=format&fit=crop&q=75`}
                  alt={v.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 bg-white/95 text-[10px] font-bold px-2.5 py-1 rounded-full text-gray-900">
                  {v.badge}
                </span>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="text-sm font-bold text-gray-900 leading-snug">{v.name}</h3>
                </div>
                <p className="text-xs text-gray-500 mb-2">{v.spec}</p>
                <div className="flex items-center gap-1 mb-3">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span className="text-xs font-bold text-gray-900">{v.rating}</span>
                  <span className="text-xs text-gray-400">({v.reviews})</span>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-base font-black text-gray-900">{v.price}</p>
                    <p className="text-[11px] text-gray-400">{v.mileage}</p>
                  </div>
                  <Link to="/Browse" className="w-9 h-9 rounded-full bg-amber-400 hover:bg-amber-500 flex items-center justify-center flex-shrink-0 transition-colors">
                    <ArrowUpRight className="w-4 h-4 text-gray-900" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Three-Column Band */}
      <section className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid md:grid-cols-3 gap-6">
          {/* Escrow / Verification photo card */}
          <div className="rounded-3xl overflow-hidden relative bg-gray-100 min-h-[280px]">
            <img
              src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=700&auto=format&fit=crop&q=75"
              alt="Verified inspection"
              className="w-full h-full object-cover absolute inset-0"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <div className="absolute bottom-0 p-6">
              <p className="text-[11px] font-bold tracking-[0.15em] text-amber-400 uppercase mb-1">Escrow Made Easy</p>
              <h3 className="text-xl font-black text-white mb-2">150-Point Parity Inspection</h3>
              <Link to="/FinancingTools" className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-white/15 backdrop-blur-sm px-3 py-2 rounded-full hover:bg-white/25 transition-colors">
                Book an Appointment <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>

          {/* Gold solid card */}
          <div className="rounded-3xl bg-amber-400 p-8 flex flex-col justify-between min-h-[280px]">
            <div>
              <p className="text-[11px] font-bold tracking-[0.15em] text-gray-900/70 uppercase mb-2">Zero Markup</p>
              <h3 className="text-2xl font-black text-gray-900 leading-tight mb-3">A Fairer Way to<br />Trade Cars</h3>
              <p className="text-sm text-gray-900/80 leading-relaxed">
                We're committed to cutting dealership fees out of the equation entirely — verified, peer-to-peer, and bonded.
              </p>
            </div>
            <Link to="/About" className="inline-flex items-center gap-1.5 text-sm font-bold text-gray-900 mt-6">
              Our Mission <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Testimonial card */}
          <div className="rounded-3xl border border-gray-200 p-8 flex flex-col justify-between min-h-[280px]">
            <div>
              <p className="text-[11px] font-bold tracking-[0.15em] text-gray-400 uppercase mb-4">What Our Traders Say</p>
              <h3 className="text-xl font-black text-gray-900 mb-4">Real People.<br />Real Trades.</h3>
              <p className="text-sm text-gray-600 leading-relaxed italic">
                "{testimonials[testimonialIdx].quote}"
              </p>
            </div>
            <div className="flex items-center justify-between mt-6">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-gray-900 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                  {testimonials[testimonialIdx].name.split(" ").map(n => n[0]).join("")}
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-900">{testimonials[testimonialIdx].name}</p>
                  <p className="text-[11px] text-gray-400">{testimonials[testimonialIdx].role}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setTestimonialIdx((i) => (i - 1 + testimonials.length) % testimonials.length)}
                  className="w-7 h-7 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:bg-gray-50"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setTestimonialIdx((i) => (i + 1) % testimonials.length)}
                  className="w-7 h-7 rounded-full bg-amber-400 flex items-center justify-center text-gray-900 hover:bg-amber-500"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="rounded-[40px] bg-gray-900 px-8 py-14 text-center relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-amber-400/20 rounded-full blur-3xl -z-0" />
          <div className="relative z-10 max-w-2xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">Ready to Swap or Sell Your Vehicle?</h2>
            <p className="text-gray-400 mb-8">Join the verified car exchange community today. Start your 14-day free trial — no credit card required.</p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/FreeTrial">
                <Button size="lg" className="bg-amber-400 hover:bg-amber-300 text-gray-900 font-bold px-8 py-6 rounded-full text-sm">
                  Start 14-Day Free Trial <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link to="/Pricing">
                <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/10 font-bold px-8 py-6 rounded-full text-sm">
                  View Pricing Plans
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-2.5">
            <img src={SWAPEX_LOGO_URL} alt={BRAND_NAME} className="w-7 h-7 rounded-lg object-contain" />
            <span className="text-lg font-extrabold text-gray-900">{BRAND_NAME}</span>
          </Link>
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm font-medium text-gray-500">
            {navLinks.map((link) => (
              <Link key={link.title} to={link.url} className="hover:text-gray-900">{link.title}</Link>
            ))}
            <Link to="/About" className="hover:text-gray-900">About</Link>
            <Link to="/TermsOfService" className="hover:text-gray-900">Terms</Link>
          </div>
          <div className="flex items-center gap-3">
            <a href="#" className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:text-gray-900"><Instagram className="w-3.5 h-3.5" /></a>
            <a href="#" className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:text-gray-900"><Facebook className="w-3.5 h-3.5" /></a>
            <a href="#" className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:text-gray-900"><Twitter className="w-3.5 h-3.5" /></a>
            <a href="#" className="w-8 h-8 rounded-full border border-gray-200 flex items-center justify-center text-gray-500 hover:text-gray-900"><Youtube className="w-3.5 h-3.5" /></a>
          </div>
        </div>
        <div className="border-t border-gray-100 py-4">
          <p className="text-center text-xs text-gray-400">&copy; {new Date().getFullYear()} {BRAND_NAME}. All rights reserved. · Trade Smarter, Together.</p>
        </div>
      </footer>
    </div>
  );
}
