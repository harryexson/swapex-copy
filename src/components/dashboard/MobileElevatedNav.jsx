import React from "react";
import { Link, useLocation } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { 
  Home, 
  ShoppingCart, 
  MessageSquare, 
  CreditCard, 
  User,
  Repeat
} from "lucide-react";

export default function MobileElevatedNav() {
  const location = useLocation();
  const currentPath = location.pathname;

  const navItems = [
    { label: "Home", path: createPageUrl("Dashboard"), icon: Home },
    { label: "Market", path: createPageUrl("MarketplaceBrowse"), icon: ShoppingCart },
    { label: "Messages", path: createPageUrl("Messages"), icon: MessageSquare },
    { label: "Offers", path: createPageUrl("Offers"), icon: CreditCard },
    { label: "Profile", path: createPageUrl("Profile"), icon: User },
  ];

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-sm lg:hidden pointer-events-auto">
      <div className="bg-[#1F1F1F]/95 backdrop-blur-md rounded-full px-3 py-2 border border-white/10/80 shadow-[0_12px_36px_rgba(0,0,0,0.14)] flex items-center justify-between">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPath === item.path || (item.path === "/" && currentPath === "");

          return (
            <Link
              key={item.label}
              to={item.path}
              className="relative p-1"
            >
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 ${
                  isActive
                    ? "bg-[#26C090] text-black shadow-md scale-105"
                    : "text-neutral-500 hover:text-white hover:bg-[#242424]"
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
