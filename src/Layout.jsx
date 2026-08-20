import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { CompareProvider } from "./components/compare/CompareContext";
import CompareFloatingBar from "./components/compare/CompareFloatingBar";
import NotificationBell from "./components/notifications/NotificationBell";
import RealTimeNotifications from "./components/notifications/RealTimeNotifications";
import { SWAPEX_LOGO_URL, BRAND_NAME } from "./components/brand/Logo";
import { 
  LayoutDashboard, 
  Car, 
  FileText, 
  MessageSquare, 
  Package, 
  User, 
  LogOut, 
  Settings, 
  Star, 
  Scale, 
  Shield, 
  FileBarChart, 
  Bell, 
  Search, 
  Calculator,
  Heart,
  History,
  Home as HomeIcon,
  HelpCircle,
  Sparkles,
  Repeat,
  DollarSign
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/AuthContext";

const navigationItems = [
  {
    title: "Home",
    url: createPageUrl("Home"),
    icon: HomeIcon,
  },
  {
    title: "Dashboard",
    url: createPageUrl("Dashboard"),
    icon: LayoutDashboard,
  },
  {
    title: "Exchange Cars",
    url: createPageUrl("Browse"),
    icon: Repeat,
  },
  {
    title: "Marketplace",
    url: createPageUrl("MarketplaceBrowse"),
    icon: Star,
  },
  {
    title: "Vehicles Hub",
    items: [
      {
        title: "All My Listings",
        url: createPageUrl("AllMyListings"),
        icon: Package,
      },
      {
        title: "Swap Garage",
        url: createPageUrl("MyVehicles"),
        icon: Car,
      },
      {
        title: "Sale Inventory",
        url: createPageUrl("MyListings"),
        icon: DollarSign,
      },
    ]
  },
  {
    title: "Notes & Offers",
    url: createPageUrl("NotesOffers"),
    icon: FileText,
  },
  {
    title: "Favorites",
    url: createPageUrl("Favorites"),
    icon: Heart,
  },
  {
    title: "Recent Activity",
    url: createPageUrl("Recent"),
    icon: History,
  },
  {
    title: "Notifications",
    url: createPageUrl("Notifications"),
    icon: Bell,
  },
  {
    title: "Messages",
    url: createPageUrl("Messages"),
    icon: MessageSquare,
  },
  {
    title: "Financing Tools",
    url: createPageUrl("FinancingTools"),
    icon: Calculator,
  },
  {
    title: "Compare Vehicles",
    url: createPageUrl("CompareVehicles"),
    icon: Scale,
  },
  {
    title: "Pricing & Plans",
    url: createPageUrl("Pricing"),
    icon: Sparkles,
  },
  {
    title: "About SwapeX",
    url: createPageUrl("About"),
    icon: HelpCircle,
  },
  {
    title: "My Profile",
    url: createPageUrl("Profile"),
    icon: User,
  },
];

const adminNavigationItems = [
  {
    title: "Admin Dashboard",
    url: createPageUrl("AdminDashboard"),
    icon: LayoutDashboard,
  },
  {
    title: "User Management",
    url: createPageUrl("AdminUsers"),
    icon: User,
  },
  {
    title: "Vehicle Management",
    url: createPageUrl("AdminVehicleManagement"),
    icon: Car,
  },
  {
    title: "Vehicle Verification",
    url: createPageUrl("AdminVehicleVerification"),
    icon: Car,
  },
  {
    title: "Dispute Resolution",
    url: createPageUrl("AdminDisputes"),
    icon: Scale,
  },
  {
    title: "User Moderation",
    url: createPageUrl("AdminModeration"),
    icon: Shield,
  },
  {
    title: "Platform Settings",
    url: createPageUrl("AdminSettings"),
    icon: Settings,
  },
  {
    title: "Support Tickets",
    url: createPageUrl("AdminSupport"),
    icon: MessageSquare,
  },
  {
    title: "Refund Requests",
    url: createPageUrl("AdminRefunds"),
    icon: FileText,
  },
  {
    title: "Platform Reports",
    url: createPageUrl("AdminReports"),
    icon: FileBarChart,
  },
  {
    title: "Report Analysis",
    url: createPageUrl("AdminVehicleReportAnalysis"),
    icon: FileText,
  },
  {
    title: "Stripe Setup",
    url: createPageUrl("AdminStripeSetup"),
    icon: Settings,
  },
];

export default function Layout({ children, currentPageName }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  // Pages that render full screen without the sidebar wrapper
  const isStandAlonePage = [
    'Home', 
    'About', 
    'Login', 
    'Register', 
    'FreeTrial', 
    'ForgotPassword', 
    'ResetPassword'
  ].includes(currentPageName);

  const { data: unreadCount = 1 } = useQuery({
    queryKey: ['unread-messages', user?.email],
    queryFn: async () => {
      if (!user?.email) return 0;
      try {
        const messages = await base44.entities.ChatMessage.filter({
          recipient_email: user.email,
          read: false
        });
        return messages.length;
      } catch {
        return 1;
      }
    },
    enabled: !!user?.email,
    refetchInterval: 30000,
  });

  const handleLogout = async () => {
    await logout();
    navigate('/Login');
  };

  if (isStandAlonePage) {
    return (
      <CompareProvider>
        {children}
        <CompareFloatingBar />
      </CompareProvider>
    );
  }

  const isAdminPage = location.pathname.includes('Admin');
  const navItems = (user?.role === 'admin' && isAdminPage) ? adminNavigationItems : navigationItems;

  return (
    <CompareProvider>
      {user && <RealTimeNotifications userEmail={user.email} />}
      <SidebarProvider>
        <div className="min-h-screen flex w-full bg-slate-950 text-slate-100">
          <Sidebar className="border-r border-slate-800 bg-slate-900/95 text-slate-100">
            <SidebarHeader className="border-b border-slate-800 p-4">
              <Link to="/Dashboard" className="flex items-center gap-3">
                <img 
                  src={SWAPEX_LOGO_URL}
                  alt={BRAND_NAME}
                  className="w-9 h-9 object-contain rounded-xl bg-slate-950 p-1.5 border border-slate-800"
                />
                <div>
                  <h2 className="font-extrabold text-white text-lg tracking-wide flex items-center gap-1.5">
                    {BRAND_NAME}
                    {isAdminPage && <Badge className="bg-red-500 text-[10px] py-0">ADMIN</Badge>}
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    {isAdminPage ? 'Back Office Admin' : 'Premier Dual Exchange'}
                  </p>
                </div>
              </Link>
            </SidebarHeader>
            
            <SidebarContent className="p-3 overflow-y-auto">
              <SidebarGroup>
                <SidebarGroupContent>
                  <SidebarMenu>
                    {navItems.map((item) => (
                      item.items ? (
                        <div key={item.title} className="mb-3">
                          <SidebarGroupLabel className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 py-1.5">
                            {item.title}
                          </SidebarGroupLabel>
                          {item.items.map((subItem) => {
                            const isActive = location.pathname === subItem.url || location.pathname.toLowerCase() === subItem.url.toLowerCase();
                            return (
                              <SidebarMenuItem key={subItem.title}>
                                <SidebarMenuButton 
                                  asChild 
                                  className={`rounded-xl mb-1 transition-all ${
                                    isActive
                                      ? 'bg-amber-500 text-slate-950 font-bold shadow-md' 
                                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                                  }`}
                                >
                                  <Link to={subItem.url} className="flex items-center gap-3 px-3 py-2.5">
                                    <subItem.icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
                                    <span className="text-sm">{subItem.title}</span>
                                  </Link>
                                </SidebarMenuButton>
                              </SidebarMenuItem>
                            );
                          })}
                        </div>
                      ) : (
                        <SidebarMenuItem key={item.title}>
                          {(() => {
                            const isActive = location.pathname === item.url || location.pathname.toLowerCase() === item.url.toLowerCase();
                            return (
                              <SidebarMenuButton 
                                asChild 
                                className={`rounded-xl mb-1 transition-all ${
                                  isActive
                                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md' 
                                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                                }`}
                              >
                                <Link to={item.url} className="flex items-center gap-3 px-3 py-2.5">
                                  <item.icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
                                  <span className="text-sm">{item.title}</span>
                                  {item.title === "Messages" && unreadCount > 0 && (
                                    <Badge className={`ml-auto text-[10px] ${isActive ? 'bg-slate-950 text-white' : 'bg-amber-500 text-slate-950 font-bold'}`}>
                                      {unreadCount}
                                    </Badge>
                                  )}
                                </Link>
                              </SidebarMenuButton>
                            );
                          })()}
                        </SidebarMenuItem>
                      )
                    ))}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>

              {user?.role === 'admin' && (
                <SidebarGroup className="mt-2 pt-2 border-t border-slate-800">
                  <SidebarGroupLabel className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3">
                    Portal Mode
                  </SidebarGroupLabel>
                  <SidebarGroupContent>
                    <SidebarMenuItem>
                      <SidebarMenuButton asChild className="rounded-xl text-slate-300 hover:bg-slate-800">
                        <Link to={isAdminPage ? "/Dashboard" : "/AdminDashboard"} className="flex items-center gap-3 px-3 py-2">
                          <Shield className="w-4 h-4 text-amber-400" />
                          <span className="text-sm font-semibold">{isAdminPage ? 'Switch to Trader View' : 'Switch to Admin View'}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  </SidebarGroupContent>
                </SidebarGroup>
              )}
            </SidebarContent>

            <SidebarFooter className="border-t border-slate-800 p-4 bg-slate-900">
              {user ? (
                <div className="space-y-3">
                  <Link to="/Profile" className="flex items-center gap-3 group">
                    <img 
                      src={user.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400'} 
                      alt={user.full_name} 
                      className="w-10 h-10 rounded-xl object-cover border border-slate-700 group-hover:border-amber-500 transition-colors"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-white text-sm truncate group-hover:text-amber-400 transition-colors">{user.full_name}</p>
                      <p className="text-xs text-slate-400 truncate">{user.email}</p>
                    </div>
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-red-400 transition-colors w-full px-2 py-1.5 rounded-lg hover:bg-slate-800"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <Link to="/Login">
                    <Button size="sm" variant="outline" className="w-full border-slate-700 text-slate-200 hover:text-white">
                      Sign In
                    </Button>
                  </Link>
                  <Link to="/FreeTrial">
                    <Button size="sm" className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold">
                      14-Day Free Trial
                    </Button>
                  </Link>
                </div>
              )}
            </SidebarFooter>
          </Sidebar>

          <main className="flex-1 flex flex-col overflow-hidden bg-slate-950">
            <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-6 py-4 sticky top-0 z-40">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <SidebarTrigger className="text-slate-300 hover:text-white hover:bg-slate-800 p-2 rounded-lg" />
                  
                  <div className="flex items-center gap-2 md:hidden">
                    <img 
                      src={SWAPEX_LOGO_URL}
                      alt={BRAND_NAME}
                      className="w-7 h-7 object-contain"
                    />
                    <span className="font-extrabold text-white text-lg">{BRAND_NAME}</span>
                  </div>

                  <h1 className="hidden md:block text-lg font-bold text-white capitalize">
                    {(() => {
                      const path = location.pathname.replace(/^\//, '');
                      if (!path) return 'Dashboard';
                      return path
                        .replace(/([A-Z])/g, ' $1')
                        .replace(/[-_]/g, ' ')
                        .trim();
                    })()}
                  </h1>
                </div>

                <div className="flex items-center gap-3">
                  <Link to="/CompareVehicles" className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors" title="Compare Matrix">
                    <Scale className="w-5 h-5" />
                  </Link>
                  
                  <Link to="/Favorites" className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-colors" title="Saved Garage">
                    <Heart className="w-5 h-5" />
                  </Link>

                  {user && <NotificationBell userEmail={user.email} />}

                  {user ? (
                    <Link to="/Profile" title="My Profile">
                      <div className="w-9 h-9 rounded-xl overflow-hidden border border-slate-700 hover:border-amber-500 transition-colors">
                        <img 
                          src={user.avatar_url || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400'} 
                          alt={user.full_name} 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </Link>
                  ) : (
                    <Link to="/Login">
                      <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold">
                        Sign In
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </header>

            <div className="flex-1 overflow-auto">
              {children}
            </div>
          </main>
        </div>
      </SidebarProvider>
      <CompareFloatingBar />
    </CompareProvider>
  );
}