import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  ShieldCheck, 
  UserCheck, 
  Car, 
  CreditCard, 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight,
  Search,
  Store,
  Calendar,
  Utensils,
  Truck,
  Sparkles,
  Lock,
  ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export default function AppointmentBooking() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1); // 1: Date & Time, 2: Details, 3: Confirm
  const [selectedStaff, setSelectedStaff] = useState("Adebayo Ola");
  const [selectedDate, setSelectedDate] = useState(12); // Day of August 2026
  const [selectedTime, setSelectedTime] = useState("11:30 AM");
  const [currency, setCurrency] = useState("NGN"); // 'NGN' or 'USD'
  
  // Step 2 Form
  const [vinNumber, setVinNumber] = useState("1HGCR2F83HA829104");
  const [vehicleName, setVehicleName] = useState("2025 Porsche 911 Turbo S");
  const [hubLocation, setHubLocation] = useState("SWAPEX Safe Exchange Hub (Main Airport Depot)");
  const [notes, setNotes] = useState("Please verify parity differential and title lien clearance.");

  // Payment state
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  const staffMembers = [
    { name: "Adebayo Ola", role: "Senior Master Inspector", rating: 4.9 },
    { name: "Chioma Eze", role: "Title & Escrow Officer", rating: 5.0 },
    { name: "Marcus Vance", role: "Parity Diagnostics Lead", rating: 4.8 },
  ];

  const timeSlots = [
    "09:00 AM", "10:15 AM", "11:30 AM", "01:00 PM", "02:30 PM", "04:00 PM", "05:15 PM"
  ];

  const priceAmount = currency === "NGN" ? "NGN 3,500" : "$89.00 USD";

  const handleConfirmAndPay = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setBookingConfirmed(true);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-white pb-28">
      
      {/* ─── TOP GLOBAL NAVIGATION BAR (Attached Image 1) ─── */}
      <header className="bg-white/[0.04] border-b border-white/10 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Brand Logo & Categories */}
          <div className="flex items-center gap-6 overflow-x-auto scrollbar-none">
            <Link to={createPageUrl("Dashboard")} className="flex items-center gap-2 flex-shrink-0">
              <div className="w-8 h-8 rounded-xl bg-amber-400 text-black flex items-center justify-center font-black text-sm">
                S
              </div>
              <span className="font-black text-lg tracking-tight text-slate-950">SWAPEX</span>
            </Link>

            <nav className="hidden md:flex items-center gap-5 text-xs font-bold text-neutral-400">
              <Link to={createPageUrl("MarketplaceBrowse")} className="flex items-center gap-1.5 hover:text-slate-950 transition-colors">
                <Store className="w-4 h-4 text-neutral-500" />
                <span>Marketplace</span>
              </Link>
              <Link to={createPageUrl("AppointmentBooking")} className="flex items-center gap-1.5 text-slate-950">
                <Calendar className="w-4 h-4 text-slate-950" />
                <span>Appointments</span>
              </Link>
              <Link to={createPageUrl("Browse")} className="flex items-center gap-1.5 hover:text-slate-950 transition-colors">
                <Car className="w-4 h-4 text-neutral-500" />
                <span>Rides & Swaps</span>
              </Link>
              <Link to={createPageUrl("Agreements")} className="flex items-center gap-1.5 hover:text-slate-950 transition-colors">
                <Truck className="w-4 h-4 text-neutral-500" />
                <span>Deliveries / Escrow</span>
              </Link>
            </nav>
          </div>

          {/* Right Profile & Switchers */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-1 bg-white/[0.05] p-1 rounded-full text-xs font-bold">
              <button 
                onClick={() => setCurrency("NGN")}
                className={`px-2.5 py-1 rounded-full ${currency === "NGN" ? "bg-white/[0.04] text-slate-950 shadow-sm" : "text-neutral-500"}`}
              >
                NGN
              </button>
              <button 
                onClick={() => setCurrency("USD")}
                className={`px-2.5 py-1 rounded-full ${currency === "USD" ? "bg-white/[0.04] text-slate-950 shadow-sm" : "text-neutral-500"}`}
              >
                USD
              </button>
            </div>

            <Link to={createPageUrl("Profile")}>
              <div className="w-9 h-9 rounded-full bg-amber-400 text-black flex items-center justify-center font-bold text-xs">
                DF
              </div>
            </Link>
          </div>

        </div>
      </header>

      {/* Main Booking Container */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* ─── STEPPER WIZARD (Attached Image 1) ─── */}
        <div className="flex items-center gap-4 text-xs font-extrabold text-neutral-500">
          <div className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold ${
              currentStep === 1 ? "bg-amber-400 text-black" : currentStep > 1 ? "bg-emerald-600 text-white" : "bg-white/10 text-neutral-400"
            }`}>
              {currentStep > 1 ? "✓" : "1"}
            </div>
            <span className={currentStep === 1 ? "text-white" : ""}>Date & Time</span>
          </div>

          <div className="w-8 h-px bg-white/10" />

          <div className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold ${
              currentStep === 2 ? "bg-amber-400 text-black" : currentStep > 2 ? "bg-emerald-600 text-white" : "bg-white/10 text-neutral-400"
            }`}>
              {currentStep > 2 ? "✓" : "2"}
            </div>
            <span className={currentStep === 2 ? "text-white" : ""}>Details</span>
          </div>

          <div className="w-8 h-px bg-white/10" />

          <div className="flex items-center gap-2">
            <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold ${
              currentStep === 3 ? "bg-amber-400 text-black" : "bg-white/10 text-neutral-400"
            }`}>
              3
            </div>
            <span className={currentStep === 3 ? "text-white" : ""}>Confirm</span>
          </div>
        </div>

        {/* ─── TWO COLUMN APPOINTMENT LAYOUT ─── */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Form Steps */}
          <div className="lg:col-span-7 bg-white/[0.04] rounded-[32px] p-6 sm:p-8 border border-white/10 shadow-sm space-y-6">
            
            {bookingConfirmed ? (
              <div className="text-center py-12 space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-black text-white">Appointment Confirmed!</h3>
                <p className="text-xs text-neutral-500 max-w-md mx-auto leading-relaxed">
                  Your inspection & escrow appointment has been locked with <strong>{selectedStaff}</strong> for <strong>August {selectedDate}, 2026 at {selectedTime}</strong>.
                </p>
                <div className="pt-4 flex justify-center gap-3">
                  <Link to={createPageUrl("Dashboard")}>
                    <Button className="rounded-full bg-amber-400 hover:bg-amber-300 text-black px-6">
                      Return to Dashboard
                    </Button>
                  </Link>
                  <Link to={createPageUrl("Agreements")}>
                    <Button variant="outline" className="rounded-full px-6">
                      View Escrow Agreement
                    </Button>
                  </Link>
                </div>
              </div>
            ) : currentStep === 1 ? (
              <>
                <div>
                  <h2 className="text-2xl font-black text-white">Choose your appointment</h2>
                  <p className="text-xs text-neutral-500 font-semibold mt-0.5">
                    SWAPEX Parity & Escrow Inspection · 30 min
                  </p>
                </div>

                {/* Staff Selection */}
                <div>
                  <label className="text-xs font-bold text-white block mb-2.5">
                    Select Staff
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {staffMembers.map((staff) => {
                      const isSelected = selectedStaff === staff.name;
                      return (
                        <button
                          key={staff.name}
                          onClick={() => setSelectedStaff(staff.name)}
                          className={`text-xs px-5 py-3 rounded-2xl font-bold transition-all ${
                            isSelected
                              ? "bg-amber-400 text-black shadow-md"
                              : "bg-[#08090c] hover:bg-white/[0.05] text-neutral-300 border border-white/10"
                          }`}
                        >
                          {staff.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Date Selection (August 2026 Calendar) */}
                <div className="pt-2">
                  <div className="flex items-center justify-between mb-3">
                    <label className="text-xs font-bold text-white">
                      Select Date
                    </label>
                    <div className="flex items-center gap-1 text-xs font-extrabold text-neutral-200">
                      <span>August 2026</span>
                    </div>
                  </div>

                  {/* Days of week */}
                  <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-neutral-500 mb-2">
                    <span>Su</span>
                    <span>Mo</span>
                    <span>Tu</span>
                    <span>We</span>
                    <span>Th</span>
                    <span>Fr</span>
                    <span>Sa</span>
                  </div>

                  {/* Calendar Matrix */}
                  <div className="grid grid-cols-7 gap-1 text-center">
                    {Array.from({ length: 31 }).map((_, i) => {
                      const day = i + 1;
                      const isSelected = selectedDate === day;
                      return (
                        <button
                          key={day}
                          onClick={() => setSelectedDate(day)}
                          className={`h-10 rounded-xl text-xs font-bold flex items-center justify-center transition-all ${
                            isSelected
                              ? "bg-amber-400 text-black font-extrabold shadow-sm"
                              : "hover:bg-white/[0.05] text-neutral-300"
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Time Slots */}
                <div>
                  <label className="text-xs font-bold text-white block mb-2.5">
                    Available Time Slots
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {timeSlots.map((slot) => {
                      const isSelected = selectedTime === slot;
                      return (
                        <button
                          key={slot}
                          onClick={() => setSelectedTime(slot)}
                          className={`text-xs px-4 py-2.5 rounded-full font-bold transition-all ${
                            isSelected
                              ? "bg-amber-400 text-black shadow-sm"
                              : "bg-[#08090c] hover:bg-white/[0.05] text-neutral-300 border border-white/10"
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex justify-end">
                  <Button
                    onClick={() => setCurrentStep(2)}
                    className="rounded-full bg-amber-400 hover:bg-amber-300 text-black px-8 py-6 font-bold text-xs"
                  >
                    <span>Proceed to Details</span>
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </>
            ) : currentStep === 2 ? (
              <>
                <div>
                  <h2 className="text-2xl font-black text-white">Vehicle & Escrow Details</h2>
                  <p className="text-xs text-neutral-500 font-semibold mt-0.5">
                    Enter the target vehicle VIN and preferred exchange hub
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-white block mb-1">
                      Vehicle Make & Model
                    </label>
                    <Input
                      value={vehicleName}
                      onChange={(e) => setVehicleName(e.target.value)}
                      className="rounded-2xl bg-[#08090c] border-white/10 font-semibold text-xs h-11"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-white block mb-1">
                      Vehicle VIN (17 Characters)
                    </label>
                    <Input
                      value={vinNumber}
                      onChange={(e) => setVinNumber(e.target.value)}
                      className="rounded-2xl bg-[#08090c] border-white/10 font-mono text-xs h-11 uppercase"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-white block mb-1">
                      Designated SWAPEX Hub
                    </label>
                    <Input
                      value={hubLocation}
                      onChange={(e) => setHubLocation(e.target.value)}
                      className="rounded-2xl bg-[#08090c] border-white/10 font-semibold text-xs h-11"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-white block mb-1">
                      Special Notes for Inspector
                    </label>
                    <Input
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="rounded-2xl bg-[#08090c] border-white/10 font-semibold text-xs h-11"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentStep(1)}
                    className="rounded-full px-6 py-6 font-bold text-xs"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={() => setCurrentStep(3)}
                    className="rounded-full bg-amber-400 hover:bg-amber-300 text-black px-8 py-6 font-bold text-xs"
                  >
                    <span>Proceed to Confirm</span>
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div>
                  <h2 className="text-2xl font-black text-white">Confirm & Secure with Escrow</h2>
                  <p className="text-xs text-neutral-500 font-semibold mt-0.5">
                    Review your booking and authorize through Stripe Escrow
                  </p>
                </div>

                <div className="p-5 rounded-2xl bg-[#08090c] border border-white/10 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-neutral-500 font-medium">Assigned Inspector:</span>
                    <span className="font-bold text-white">{selectedStaff}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-neutral-500 font-medium">Date & Time:</span>
                    <span className="font-bold text-white">August {selectedDate}, 2026 at {selectedTime}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-neutral-500 font-medium">Vehicle:</span>
                    <span className="font-bold text-white">{vehicleName}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-neutral-500 font-medium">Hub Location:</span>
                    <span className="font-bold text-white">{hubLocation}</span>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentStep(2)}
                    className="rounded-full px-6 py-6 font-bold text-xs"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={handleConfirmAndPay}
                    disabled={isProcessing}
                    className="rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-6 font-bold text-xs shadow-lg shadow-emerald-600/20"
                  >
                    {isProcessing ? "Processing Escrow..." : `Confirm & Pay ${priceAmount}`}
                  </Button>
                </div>
              </>
            )}

          </div>

          {/* Right Column: Appointment Summary Card (Attached Image 1) */}
          <div className="lg:col-span-5 bg-white/[0.04] rounded-[32px] p-6 sm:p-8 border border-white/10 shadow-sm space-y-6">
            
            {/* Summary Item Header */}
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center flex-shrink-0 text-amber-600">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white">
                  SWAPEX Parity & Escrow Inspection
                </h3>
                <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                  Comprehensive 150-point diagnostic parity check, lien verification, and guaranteed escrow title handover.
                </p>
              </div>
            </div>

            <div className="border-t border-white/10 pt-4 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-neutral-500 font-bold">Duration</span>
                <span className="font-bold text-white">30 min</span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-neutral-500 font-bold">Price</span>
                <span className="font-black text-slate-950 text-sm">{priceAmount}</span>
              </div>
            </div>

            {/* Protected by AfriBook / SWAPEX badge */}
            <div className="p-4 rounded-2xl bg-[#08090c] border border-white/10 flex items-center gap-3">
              <div className="w-4 h-4 rounded-full border border-white/20 flex items-center justify-center text-[10px] text-neutral-500">
                🛡️
              </div>
              <span className="text-xs text-neutral-500 font-medium">
                Your booking is protected by SWAPEX's secure escrow platform
              </span>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
