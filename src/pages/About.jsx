import React, { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { 
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { 
  ShieldCheck, 
  Sparkles, 
  ArrowRight, 
  Car, 
  Repeat, 
  Lock, 
  Users, 
  FileCheck2, 
  Award, 
  Mail, 
  Phone, 
  MapPin, 
  CheckCircle2,
  HelpCircle,
  Clock,
  Zap,
  Globe2,
  Building2
} from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { SWAPEX_LOGO_URL, BRAND_NAME } from "../components/brand/Logo";

export default function AboutPage() {
  const [contactForm, setContactForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  const [submitted, setSubmitted] = useState(false);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (!contactForm.email || !contactForm.name || !contactForm.message) {
      toast.error("Please fill in all required fields.");
      return;
    }
    setSubmitted(true);
    toast.success("Thank you! Your message has been sent to our concierge support team.");
    setContactForm({ name: "", email: "", subject: "", message: "" });
  };

  const howItWorksSteps = [
    {
      step: "01",
      title: "List & Verify Your Vehicle",
      description: "Upload detailed vehicle photos, specifications, and run instant VinAudit verification for verified ownership badge.",
      icon: Car
    },
    {
      step: "02",
      title: "Smart Matching or Browse",
      description: "Use our AI matching algorithm to find complementary traders, or browse the exchange marketplace with advanced swap filters.",
      icon: Repeat
    },
    {
      step: "03",
      title: "Negotiate & Agree Terms",
      description: "Exchange direct offers with cash difference calculations, private chat negotiation, and escrow parity agreements.",
      icon: Lock
    },
    {
      step: "04",
      title: "Sign & Secure Swap",
      description: "Execute digital legally binding swap agreements or bills of sale with optional carrier delivery and escrow protection.",
      icon: FileCheck2
    }
  ];

  const safetyFeatures = [
    {
      title: "VinAudit & Title Verification",
      description: "Every vehicle listed goes through VIN verification against stolen databases, salvage titles, and lien registries.",
      icon: ShieldCheck
    },
    {
      title: "Integrated Escrow Protection",
      description: "Cash differences and purchase funds are safely held in bonded escrow until both parties confirm delivery and inspection.",
      icon: Lock
    },
    {
      title: "Legally Binding Digital Agreements",
      description: "Automated swap agreements, bills of sale, and dispute arbitration contracts generated for state DMV compliance.",
      icon: FileCheck2
    },
    {
      title: "Verified Community & Identity",
      description: "Multi-factor authentication, ID verification, and peer reviews protect traders and buyers from fraud.",
      icon: Users
    }
  ];

  const faqs = [
    {
      q: "How does car swapping work on SwapeX?",
      a: "Car swapping allows two vehicle owners to trade vehicles directly. If values differ, the parties can agree on a cash difference (boot) paid via our secure escrow service. Digital swap agreements are automatically generated for DMV title transfers."
    },
    {
      q: "What is the difference between Exchange and Marketplace?",
      a: "Exchange is specifically designed for bilateral or multi-party vehicle trades (swap vehicle for vehicle + optional cash difference). Marketplace is a premium direct buy/sell sales platform for outright vehicle purchases and dealer inventory."
    },
    {
      q: "How does SwapeX protect my transaction?",
      a: "SwapeX uses 4 layers of protection: VinAudit title/ownership verification, Stripe-powered escrow for all funds, automated legal swap agreements, and nationwide carrier transport tracking."
    },
    {
      q: "Are the digital swap contracts legally binding?",
      a: "Yes. SwapeX contracts include DMV-compliant terms, liability disclaimers, inspection clauses, and digital signatures recognized under the Electronic Signatures in Global and National Commerce Act (E-SIGN)."
    },
    {
      q: "Can I swap a vehicle with an existing loan/lien?",
      a: "Yes. Our escrow team coordinates lender payoff parity, equity release, and title forwarding to ensure a seamless swap transition."
    }
  ];

  return (
    <div className="min-h-screen bg-[#161616] text-white selection:bg-[#26C090] selection:text-black">
      {/* Hero Section */}
      <section className="relative pt-24 pb-20 px-6 overflow-hidden bg-gradient-to-b from-slate-900 via-slate-950 to-slate-950">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#26C090]/10 via-transparent to-transparent pointer-events-none" />
        
        <div className="max-w-7xl mx-auto relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Badge className="bg-[#26C090]/20 text-[#26C090] border-[#26C090]/30 px-4 py-1.5 text-sm font-semibold mb-6 rounded-full">
              <Sparkles className="w-4 h-4 mr-2" />
              The Next Evolution of Automotive Commerce
            </Badge>

            <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight leading-tight max-w-4xl mx-auto mb-6">
              Pioneering the Future of{" "}
              <span className="bg-gradient-to-r from-[#26C090] via-[#2DD9A3] to-[#1FA87C] bg-clip-text text-transparent">
                Vehicle Swapping & Sales
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-neutral-400 max-w-3xl mx-auto leading-relaxed mb-10">
              SwapeX is the world’s premier dual platform bridging vehicle-to-vehicle trades and high-end automotive marketplace commerce with bank-grade escrow and AI matchmaking.
            </p>

            <div className="flex flex-wrap justify-center gap-4">
              <Link to={createPageUrl("Browse")}>
                <Button size="lg" className="bg-[#26C090] hover:bg-[#1FA87C] text-slate-950 font-bold px-8 py-6 rounded-xl shadow-lg shadow-[#26C090]/20">
                  <Repeat className="w-5 h-5 mr-2" />
                  Explore Exchange Cars
                </Button>
              </Link>
              <Link to={createPageUrl("FreeTrial")}>
                <Button size="lg" variant="outline" className="border-white/10 bg-[#070707]/80 hover:bg-[#242424] text-white font-semibold px-8 py-6 rounded-xl">
                  Start 14-Day Free Trial
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Mission & Vision Section */}
      <section className="py-20 px-6 max-w-7xl mx-auto border-t border-white/10/60">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#26C090]/10 border border-[#26C090]/20 rounded-lg text-[#26C090] text-xs font-bold uppercase tracking-wider">
              <Award className="w-4 h-4" />
              Our Mission
            </div>
            <h2 className="text-3xl sm:text-4xl font-bold text-white leading-snug">
              Unlocking Vehicle Equity Without the Friction of Dealership Trade-Ins
            </h2>
            <p className="text-neutral-400 leading-relaxed">
              Traditional car dealerships take thousands in margins during trade-ins. SwapeX empowers owners to trade directly peer-to-peer at true market value, eliminating the middleman markup while delivering full legal, escrow, and title protection.
            </p>
            
            <div className="grid sm:grid-cols-2 gap-4 pt-4">
              <div className="p-4 bg-[#070707]/80 border border-white/10 rounded-2xl">
                <h4 className="font-bold text-white text-lg mb-1">$0 Dealership Tax</h4>
                <p className="text-xs text-neutral-400">Save up to $4,500 per trade in retail markup and dealer fees.</p>
              </div>
              <div className="p-4 bg-[#070707]/80 border border-white/10 rounded-2xl">
                <h4 className="font-bold text-white text-lg mb-1">100% Escrow Backed</h4>
                <p className="text-xs text-neutral-400">Every cash difference and purchase is secured until transfer complete.</p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="p-8 bg-gradient-to-br from-slate-900 to-slate-900/50 border border-white/10 rounded-3xl shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-[#26C090]/10 rounded-full blur-3xl -mr-20 -mt-20" />
              <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-3">
                <Globe2 className="w-6 h-6 text-[#26C090]" />
                Our Vision
              </h3>
              <p className="text-neutral-400 leading-relaxed mb-6">
                "To create a frictionless, borderless vehicle exchange ecosystem where driving your dream car is as dynamic and continuous as changing your mind."
              </p>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm text-neutral-400">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <span>Nationwide verified swap network across all 50 states</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-neutral-400">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <span>Real-time parity valuation using live market analytics</span>
                </div>
                <div className="flex items-center gap-3 text-sm text-neutral-400">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <span>Seamless digital bill of sale and title transfer coordination</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-6 bg-[#070707]/40 border-t border-white/10/60">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">How SwapeX Works</h2>
            <p className="text-neutral-400">A streamlined, 4-step framework engineered for maximum security, fair valuation, and zero stress.</p>
          </div>

          <div className="grid md:grid-cols-4 gap-6">
            {howItWorksSteps.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="p-6 bg-[#070707]/85 backdrop-blur-xl border border-white/10 hover:border-[#26C090]/50 rounded-2xl transition-all group relative">
                  <div className="text-3xl font-extrabold text-slate-700 group-hover:text-[#26C090] transition-colors mb-4">
                    {item.step}
                  </div>
                  <div className="w-12 h-12 bg-[#26C090]/10 text-[#26C090] rounded-xl flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                  <p className="text-xs text-neutral-400 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Trust & Safety Section */}
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 text-xs font-bold uppercase tracking-wider mb-3">
            <ShieldCheck className="w-4 h-4" />
            Institutional Grade Trust
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Built-In Trust & Security</h2>
          <p className="text-neutral-400">Every swap and purchase is shielded by multi-tiered verification, escrow, and legal warranties.</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {safetyFeatures.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <Card key={idx} className="bg-[#070707]/80 border-white/10 text-white rounded-2xl">
                <CardHeader>
                  <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-xl flex items-center justify-center mb-3">
                    <Icon className="w-6 h-6" />
                  </div>
                  <CardTitle className="text-lg text-white font-bold">{feat.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xs text-neutral-400 leading-relaxed">{feat.description}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-6 bg-[#070707]/30 border-t border-white/10/60">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3 flex items-center justify-center gap-3">
              <HelpCircle className="w-8 h-8 text-[#26C090]" />
              Frequently Asked Questions
            </h2>
            <p className="text-neutral-400 text-sm">Everything you need to know about trading, selling, and escrow protection on SwapeX.</p>
          </div>

          <Accordion type="single" collapsible className="space-y-4">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="border border-white/10 bg-[#070707]/80 rounded-xl px-6">
                <AccordionTrigger className="text-white hover:text-[#26C090] text-left font-semibold py-4">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-neutral-400 text-sm leading-relaxed pb-4">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-20 px-6 max-w-7xl mx-auto border-t border-white/10/60">
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <Badge className="bg-[#26C090]/10 text-[#26C090] border-[#26C090]/20 mb-4">Concierge Support</Badge>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Get in Touch with Our Team</h2>
            <p className="text-neutral-400 text-sm leading-relaxed mb-8">
              Whether you have questions about parity valuation, listing your collection, or escrow settlement, our specialists are available 24/7.
            </p>

            <div className="space-y-4">
              <div className="flex items-center gap-4 p-4 bg-[#070707]/80 border border-white/10 rounded-xl">
                <div className="w-10 h-10 bg-[#26C090]/10 text-[#26C090] rounded-lg flex items-center justify-center">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-neutral-400">Direct Email</p>
                  <p className="text-sm font-semibold text-white">concierge@swapex.com</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 bg-[#070707]/80 border border-white/10 rounded-xl">
                <div className="w-10 h-10 bg-[#26C090]/10 text-[#26C090] rounded-lg flex items-center justify-center">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-neutral-400">Toll-Free Support</p>
                  <p className="text-sm font-semibold text-white">+1 (800) 555-SWAP</p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-4 bg-[#070707]/80 border border-white/10 rounded-xl">
                <div className="w-10 h-10 bg-[#26C090]/10 text-[#26C090] rounded-lg flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-neutral-400">Headquarters Hub</p>
                  <p className="text-sm font-semibold text-white">Chicago Automotive Innovation Center, IL 60601</p>
                </div>
              </div>
            </div>
          </div>

          <Card className="bg-[#070707]/85 backdrop-blur-xl border-white/10 text-white rounded-2xl p-6 shadow-2xl">
            <CardHeader className="px-0 pt-0">
              <CardTitle className="text-xl text-white font-bold">Send a Message</CardTitle>
              <CardDescription className="text-neutral-400 text-xs">Our concierge desk typically responds within 15 minutes.</CardDescription>
            </CardHeader>
            <CardContent className="px-0 pb-0">
              {submitted ? (
                <div className="p-8 text-center bg-emerald-500/10 border border-emerald-500/30 rounded-xl">
                  <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-white mb-1">Message Received!</h3>
                  <p className="text-xs text-neutral-400">An automotive concierge agent will follow up with your inquiry shortly.</p>
                  <Button onClick={() => setSubmitted(false)} variant="outline" className="mt-4 border-white/10 text-xs">
                    Send Another Message
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleContactSubmit} className="space-y-4">
                  <div>
                    <Label className="text-xs font-semibold text-neutral-400">Your Full Name *</Label>
                    <Input
                      required
                      placeholder="e.g. Donna Freeman"
                      value={contactForm.name}
                      onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                      className="bg-[#161616] border-white/10 text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-xs font-semibold text-neutral-400">Email Address *</Label>
                    <Input
                      type="email"
                      required
                      placeholder="you@email.com"
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      className="bg-[#161616] border-white/10 text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-xs font-semibold text-neutral-400">Subject</Label>
                    <Input
                      placeholder="e.g. Escrow Inquiry / Vehicle Swap Question"
                      value={contactForm.subject}
                      onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                      className="bg-[#161616] border-white/10 text-white mt-1"
                    />
                  </div>

                  <div>
                    <Label className="text-xs font-semibold text-neutral-400">Your Message *</Label>
                    <Textarea
                      required
                      rows={4}
                      placeholder="How can our automotive team assist you today?"
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      className="bg-[#161616] border-white/10 text-white mt-1"
                    />
                  </div>

                  <Button type="submit" className="w-full bg-[#26C090] hover:bg-[#1FA87C] text-slate-950 font-bold py-5 rounded-xl">
                    Submit Message
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
