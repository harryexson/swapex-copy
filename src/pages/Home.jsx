import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  DollarSign
} from "lucide-react";
import { motion } from "framer-motion";

export default function HomePage() {
  const [user, setUser] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));

    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // If user is authenticated, redirect to dashboard
  if (user) {
    window.location.href = createPageUrl("Dashboard");
    return null;
  }

  const features = [
    {
      icon: Shield,
      title: "Verified Listings",
      description: "Every vehicle verified for ownership and history with VinAudit reports"
    },
    {
      icon: FileText,
      title: "Legal Protection",
      description: "Professional swap agreements and bills of sale generated automatically"
    },
    {
      icon: Sparkles,
      title: "AI-Powered Matching",
      description: "Smart algorithms find your perfect swap partner or buyer"
    },
    {
      icon: MessageSquare,
      title: "Secure Communication",
      description: "Built-in messaging system to negotiate safely"
    },
    {
      icon: DollarSign,
      title: "Fair Valuations",
      description: "AI-driven market valuations ensure you get the best deal"
    },
    {
      icon: Users,
      title: "Trusted Community",
      description: "Verified users with ratings and transaction history"
    }
  ];

  const howItWorks = [
    {
      step: "1",
      title: "List Your Vehicle",
      description: "Create a detailed listing with photos and vehicle history"
    },
    {
      step: "2",
      title: "Find Your Match",
      description: "Browse listings or get AI-powered match suggestions"
    },
    {
      step: "3",
      title: "Negotiate & Agree",
      description: "Message securely and agree on terms"
    },
    {
      step: "4",
      title: "Complete the Deal",
      description: "Sign digital agreements and make the swap or sale"
    }
  ];

  const stats = [
    { value: "10K+", label: "Active Users" },
    { value: "5K+", label: "Vehicles Listed" },
    { value: "2K+", label: "Successful Swaps" },
    { value: "4.9★", label: "Average Rating" }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'bg-white shadow-md py-4' : 'bg-transparent py-6'
      }`}>
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <Link to={createPageUrl("Home")} className="flex items-center gap-3">
            <img src={SWAPEX_LOGO_URL} alt={BRAND_NAME} className="w-10 h-10" />
            <span className="text-2xl font-bold text-slate-900">{BRAND_NAME}</span>
          </Link>
          <div className="flex items-center gap-4">
            <Link to={createPageUrl("Pricing")}>
              <Button variant="ghost" className="hidden md:inline-flex">
                Pricing
              </Button>
            </Link>
            <Button
              onClick={() => base44.auth.redirectToLogin(createPageUrl("Dashboard"))}
              variant="outline"
            >
              Sign In
            </Button>
            <Button
              onClick={() => base44.auth.redirectToLogin(createPageUrl("Dashboard"))}
              className="bg-amber-500 hover:bg-amber-600"
            >
              Get Started
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6 bg-gradient-to-br from-slate-50 via-white to-amber-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Badge className="bg-amber-100 text-amber-800 mb-6">
                <Sparkles className="w-3 h-3 mr-1" />
                Revolutionizing Vehicle Trading
              </Badge>
              <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6 leading-tight">
                Trade & Sell Vehicles
                <span className="bg-gradient-to-r from-amber-500 to-orange-500 bg-clip-text text-transparent"> Smarter</span>
              </h1>
              <p className="text-xl text-slate-600 mb-8 leading-relaxed">
                The premier platform for verified vehicle swaps and sales. 
                Connect with trusted traders, get fair valuations, and complete deals safely with digital agreements.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  size="lg"
                  className="bg-amber-500 hover:bg-amber-600 text-lg px-8 py-6"
                  onClick={() => base44.auth.redirectToLogin(createPageUrl("Dashboard"))}
                >
                  Start Trading Now
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Link to={createPageUrl("Pricing")}>
                  <Button size="lg" variant="outline" className="text-lg px-8 py-6 w-full">
                    View Pricing
                  </Button>
                </Link>
              </div>
              <div className="flex items-center gap-8 mt-8 text-sm text-slate-600">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                  No hidden fees
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                  14-day free trial
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                  Cancel anytime
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-3xl p-8 shadow-2xl">
                <img 
                  src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=800&auto=format&fit=crop"
                  alt="Premium vehicle"
                  className="rounded-2xl shadow-lg"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl shadow-xl p-6 max-w-xs">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900">Verified Safe</p>
                    <p className="text-sm text-slate-600">100% ownership verified</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-slate-900">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className="text-4xl md:text-5xl font-bold text-white mb-2">
                  {stat.value}
                </div>
                <div className="text-slate-400">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Dual Platform Section */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              Two Platforms, One Destination
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Whether you want to swap vehicles or sell for cash, we've got you covered
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Exchange Platform */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <Card className="border-2 border-blue-200 hover:border-blue-400 transition-colors h-full">
                <CardContent className="p-8">
                  <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center mb-6">
                    <Car className="w-8 h-8 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-4">Vehicle Exchange</h3>
                  <p className="text-slate-600 mb-6">
                    Trade your vehicle for another without spending cash. Perfect for enthusiasts looking to switch things up.
                  </p>
                  <ul className="space-y-3 mb-6">
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-700">List vehicles for swapping</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-700">AI-powered match suggestions</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-700">Digital swap agreements</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-700">VinAudit vehicle reports</span>
                    </li>
                  </ul>
                  <Button className="w-full bg-blue-600 hover:bg-blue-700">
                    Start Swapping
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Marketplace Platform */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <Card className="border-2 border-amber-200 hover:border-amber-400 transition-colors h-full">
                <CardContent className="p-8">
                  <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mb-6">
                    <Star className="w-8 h-8 text-amber-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-4">Premium Marketplace</h3>
                  <p className="text-slate-600 mb-6">
                    Sell your vehicle for cash to verified buyers. Premium features for serious sellers.
                  </p>
                  <ul className="space-y-3 mb-6">
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-700">List vehicles for sale</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-700">Featured listing placement</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-700">Professional sales agreements</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <span className="text-slate-700">Buyer verification</span>
                    </li>
                  </ul>
                  <Button className="w-full bg-amber-500 hover:bg-amber-600">
                    Start Selling
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-20 px-6 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              Everything You Need to Trade Safely
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Built with security, transparency, and ease of use in mind
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="border-none shadow-lg hover:shadow-xl transition-shadow h-full">
                  <CardContent className="p-6">
                    <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-xl flex items-center justify-center mb-4">
                      <feature.icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-slate-600">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              How {BRAND_NAME} Works
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Get started in minutes and complete your first trade today
            </p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            {howItWorks.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="relative"
              >
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-amber-500 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white text-2xl font-bold">
                    {item.step}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-slate-600">
                    {item.description}
                  </p>
                </div>
                {index < howItWorks.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-full w-full border-t-2 border-dashed border-slate-300 -ml-4" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Users Choose to Swap */}
      <section className="py-20 px-6 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
              Why Users Choose to Swap Vehicles
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Life changes. Your vehicle should too—without the debt or dealership hassle.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Growing Family */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <Card className="border-none shadow-xl hover:shadow-2xl transition-shadow h-full">
                <CardContent className="p-8">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-blue-600 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                    <Users className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-4 text-center">
                    Growing Family
                  </h3>
                  <p className="text-slate-600 text-center leading-relaxed mb-4">
                    Needs change. A small car might work at first, but when kids come along, families often need more space.
                  </p>
                  <p className="text-slate-700 font-medium text-center">
                    Swapping lets you upgrade to a bigger, family-friendly vehicle without taking on a new loan.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Empty Nesters */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              viewport={{ once: true }}
            >
              <Card className="border-none shadow-xl hover:shadow-2xl transition-shadow h-full">
                <CardContent className="p-8">
                  <div className="w-20 h-20 bg-gradient-to-br from-purple-400 to-purple-600 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                    <Heart className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-4 text-center">
                    Empty Nesters
                  </h3>
                  <p className="text-slate-600 text-center leading-relaxed mb-4">
                    When the kids move out, large vehicles aren't always necessary.
                  </p>
                  <p className="text-slate-700 font-medium text-center">
                    Swapping allows you to easily downsize to a smaller, easier-to-drive car—no extra cost, no dealership hassle.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Ready for Something New */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
            >
              <Card className="border-none shadow-xl hover:shadow-2xl transition-shadow h-full">
                <CardContent className="p-8">
                  <div className="w-20 h-20 bg-gradient-to-br from-amber-400 to-amber-600 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                    <Zap className="w-10 h-10 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900 mb-4 text-center">
                    Ready for Something New
                  </h3>
                  <p className="text-slate-600 text-center leading-relaxed mb-4">
                    Some users simply want a different driving experience but don't want a new payment.
                  </p>
                  <p className="text-slate-700 font-medium text-center">
                    Swapping gives you a fresh ride by matching you with someone who wants the same—a simple, mutually beneficial exchange.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Benefit Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            viewport={{ once: true }}
            className="mt-12 text-center"
          >
            <Card className="border-2 border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50 shadow-xl max-w-4xl mx-auto">
              <CardContent className="p-8">
                <TrendingUp className="w-12 h-12 text-amber-600 mx-auto mb-4" />
                <h3 className="text-2xl font-bold text-slate-900 mb-3">
                  The {BRAND_NAME} Benefit
                </h3>
                <p className="text-lg text-slate-700">
                  Vehicle swapping gives you the freedom to <span className="font-bold text-amber-600">upgrade, downsize, or try something new</span>—all without spending money or taking on new debt.
                </p>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6 bg-gradient-to-br from-slate-900 to-slate-800">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to Start Trading?
            </h2>
            <p className="text-xl text-slate-300 mb-8">
              Join thousands of users who trust {BRAND_NAME} for their vehicle trading needs
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button
                size="lg"
                className="bg-amber-500 hover:bg-amber-600 text-lg px-8 py-6"
                onClick={() => base44.auth.redirectToLogin(createPageUrl("Dashboard"))}
              >
                Get Started Free
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Link to={createPageUrl("Pricing")}>
                <Button size="lg" variant="outline" className="text-lg px-8 py-6 bg-white hover:bg-slate-50">
                  View Pricing
                </Button>
              </Link>
            </div>
            <p className="text-slate-400 mt-6">
              14-day free trial • No credit card required • Cancel anytime
            </p>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-3">
              <img src={SWAPEX_LOGO_URL} alt={BRAND_NAME} className="w-10 h-10" />
              <span className="text-2xl font-bold">{BRAND_NAME}</span>
            </div>
            <div className="flex gap-6 text-slate-400">
              <Link to={createPageUrl("Pricing")} className="hover:text-white transition-colors">
                Pricing
              </Link>
              <Link to={createPageUrl("TermsOfService")} className="hover:text-white transition-colors">
                Terms
              </Link>
              <button
                onClick={() => base44.auth.redirectToLogin(createPageUrl("Dashboard"))}
                className="hover:text-white transition-colors"
              >
                Sign In
              </button>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-slate-800 text-center text-slate-400">
            <p>© 2025 {BRAND_NAME}. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}