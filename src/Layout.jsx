import React from "react";
import { Link, useLocation } from "react-router-dom";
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
  Calculator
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

const navigationItems = [
  {
    title: "Dashboard",
    url: createPageUrl("Dashboard"),
    icon: LayoutDashboard,
  },
  {
    title: "My Profile",
    url: createPageUrl("Profile"),
    icon: User,
  },
  {
    title: "Vehicle Swap",
    items: [
      {
        title: "Browse Swaps",
        url: createPageUrl("Browse"),
        icon: Car,
      },
      {
        title: "My Vehicles",
        url: createPageUrl("MyVehicles"),
        icon: Package,
      },
      {
        title: "Swap Offers",
        url: createPageUrl("Offers"),
        icon: FileText,
      },
      {
        title: "Agreements",
        url: createPageUrl("Agreements"),
        icon: FileText,
      },
    ]
  },
  {
    title: "Premium Marketplace",
    items: [
      {
        title: "Browse Sales",
        url: createPageUrl("MarketplaceBrowse"),
        icon: Star,
      },
      {
        title: "My Listings",
        url: createPageUrl("MyListings"),
        icon: Package,
      },
      {
        title: "Sale Offers",
        url: createPageUrl("SaleOffers"),
        icon: FileText,
      },
      {
        title: "Negotiations",
        url: createPageUrl("SaleNegotiations"),
        icon: FileText,
      },
      {
        title: "Transactions",
        url: createPageUrl("SaleTransactions"),
        icon: FileText,
      },
      {
        title: "Sale Agreements",
        url: createPageUrl("SaleAgreements"),
        icon: FileText,
      },
    ]
  },
  {
    title: "Messages",
    url: createPageUrl("Messages"),
    icon: MessageSquare,
  },
  {
    title: "Pricing",
    url: createPageUrl("Pricing"),
    icon: Star,
  },
  {
    title: "Financing Calculator",
    url: createPageUrl("FinancingTools"),
    icon: Calculator,
  },
  {
    title: "Manage Subscription",
    url: createPageUrl("ManageSubscription"),
    icon: Settings,
  },
  {
    title: "Notification Settings",
    url: createPageUrl("NotificationSettings"),
    icon: Bell,
  },
  {
    title: "Saved Searches",
    url: createPageUrl("SavedSearches"),
    icon: Search,
  },
  {
    title: "All My Listings",
    url: createPageUrl("AllMyListings"),
    icon: Package,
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
    title: "Moderation & Safety",
    items: [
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
    ]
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
    title: "Analytics & Reports",
    items: [
      {
        title: "Platform Analytics",
        url: createPageUrl("AdminReports"),
        icon: FileBarChart,
      },
      {
        title: "Vehicle Report Analysis",
        url: createPageUrl("AdminVehicleReportAnalysis"),
        icon: FileText,
      },
    ]
  },
  {
    title: "Stripe Setup",
    url: createPageUrl("AdminStripeSetup"),
    icon: Settings,
  },
];

export default function Layout({ children }) {
  const location = useLocation();
  const [user, setUser] = React.useState(null);

  React.useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ['unread-messages', user?.email],
    queryFn: async () => {
      if (!user?.email) return 0;
      const messages = await base44.entities.Message.filter({
        recipient_email: user.email,
        read: false
      });
      return messages.length;
    },
    enabled: !!user?.email,
    refetchInterval: 30000,
  });

  const handleLogout = async () => {
    await base44.auth.logout();
  };

  const isAdminPage = location.pathname.includes('Admin');
  const navItems = (user?.role === 'admin' && isAdminPage) ? adminNavigationItems : navigationItems;

  return (
    <CompareProvider>
    {user && <RealTimeNotifications userEmail={user.email} />}
    <SidebarProvider>
      <style>{`
        :root {
          --background: 248 250 252;
          --foreground: 15 23 42;
          --primary: 15 23 42;
          --primary-foreground: 248 250 252;
          --accent: 245 158 11;
          --accent-foreground: 255 255 255;
          --muted: 241 245 249;
          --muted-foreground: 100 116 139;
          --border: 226 232 240;
          --sidebar: 255 255 255;
          --sidebar-foreground: 15 23 42;
          --sidebar-border: 226 232 240;
        }
      `}</style>
      
      <div className="min-h-screen flex w-full bg-slate-50">
        <Sidebar className="border-r border-slate-200 bg-white">
          <SidebarHeader className="border-b border-slate-200 p-4">
            <div className="flex items-center gap-3">
              <img 
                src={SWAPEX_LOGO_URL}
                alt={BRAND_NAME}
                className="w-10 h-10 object-contain"
              />
              <div>
                <h2 className="font-bold text-slate-900 text-lg">
                  {isAdminPage ? `${BRAND_NAME} Admin` : BRAND_NAME}
                </h2>
                <p className="text-xs text-slate-500">
                  {isAdminPage ? 'Back Office' : 'Premier Car Exchange'}
                </p>
              </div>
            </div>
          </SidebarHeader>
          
          <SidebarContent className="p-3">
            <SidebarGroup>
              <SidebarGroupContent>
                <SidebarMenu>
                  {navItems.map((item) => (
                    item.items ? (
                      <div key={item.title} className="mb-4">
                        <SidebarGroupLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-2">
                          {item.title}
                        </SidebarGroupLabel>
                        {item.items.map((subItem) => (
                          <SidebarMenuItem key={subItem.title}>
                            <SidebarMenuButton 
                              asChild 
                              className={`hover:bg-amber-50 hover:text-amber-900 transition-all duration-200 rounded-xl mb-1 ${
                                location.pathname === subItem.url 
                                  ? 'bg-amber-50 text-amber-900 border-l-4 border-amber-500' 
                                  : 'text-slate-700'
                              }`}
                            >
                              <Link to={subItem.url} className="flex items-center gap-3 px-4 py-3">
                                <subItem.icon className="w-5 h-5" />
                                <span className="font-medium">{subItem.title}</span>
                              </Link>
                            </SidebarMenuButton>
                          </SidebarMenuItem>
                        ))}
                      </div>
                    ) : (
                      <SidebarMenuItem key={item.title}>
                        <SidebarMenuButton 
                          asChild 
                          className={`hover:bg-amber-50 hover:text-amber-900 transition-all duration-200 rounded-xl mb-1 ${
                            location.pathname === item.url 
                              ? 'bg-amber-50 text-amber-900 border-l-4 border-amber-500' 
                              : 'text-slate-700'
                          }`}
                        >
                          <Link to={item.url} className="flex items-center gap-3 px-4 py-3">
                            <item.icon className="w-5 h-5" />
                            <span className="font-medium">{item.title}</span>
                            {item.title === "Messages" && unreadCount > 0 && (
                              <Badge className="ml-auto bg-amber-500 text-white">
                                {unreadCount}
                              </Badge>
                            )}
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    )
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>

            {user?.role === 'admin' && (
              <SidebarGroup>
                <SidebarGroupLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-2">
                  Quick Switch
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild>
                      <Link 
                        to={isAdminPage ? createPageUrl("Dashboard") : createPageUrl("AdminDashboard")}
                        className="flex items-center gap-3 px-4 py-3 text-slate-700 hover:bg-amber-50 hover:text-amber-900 transition-all duration-200 rounded-xl"
                      >
                        {isAdminPage ? 'User View' : 'Admin View'}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarGroupContent>
              </SidebarGroup>
            )}

            {user?.membership_status && !isAdminPage && (
              <SidebarGroup>
                <SidebarGroupLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-4 py-2">
                  Membership
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <div className="px-4 py-2">
                    <Badge 
                      className={
                        user.membership_status === 'active' 
                          ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
                          : 'bg-slate-100 text-slate-800'
                      }
                    >
                      {user.membership_status}
                    </Badge>
                  </div>
                </SidebarGroupContent>
              </SidebarGroup>
            )}
          </SidebarContent>

          <SidebarFooter className="border-t border-slate-200 p-4">
            {user && (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold text-sm">
                      {user.full_name?.[0]?.toUpperCase() || 'U'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-slate-900 text-sm truncate">{user.full_name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 transition-colors w-full px-2 py-1"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col">
          <header className="bg-white border-b border-slate-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <SidebarTrigger className="hover:bg-slate-100 p-2 rounded-lg transition-colors duration-200" />
                <div className="flex items-center gap-2 md:hidden">
                  <img 
                    src={SWAPEX_LOGO_URL}
                    alt={BRAND_NAME}
                    className="w-8 h-8 object-contain"
                  />
                  <h1 className="text-xl font-bold text-slate-900">{BRAND_NAME}</h1>
                </div>
                <h1 className="hidden md:block text-xl font-bold text-slate-800">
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
              <div className="flex items-center gap-4">
                {user && (
                  <Link to={createPageUrl("CompareVehicles")} className="text-slate-600 hover:text-slate-900 transition-colors" title="Compare Vehicles">
                    <Scale className="w-5 h-5" />
                  </Link>
                )}
                {user && <NotificationBell userEmail={user.email} />}
                {user && (
                  <Link to={createPageUrl("Profile")} title="My Profile">
                    <div className="w-8 h-8 bg-amber-500 hover:bg-amber-600 rounded-full flex items-center justify-center text-white font-semibold text-sm transition-colors cursor-pointer">
                      {user.full_name?.[0]?.toUpperCase() || 'U'}
                    </div>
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