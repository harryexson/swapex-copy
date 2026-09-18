import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Bell, 
  Check, 
  Trash2, 
  ArrowRight, 
  Repeat, 
  DollarSign, 
  Car, 
  TrendingDown, 
  CreditCard, 
  ShieldCheck, 
  MessageSquare, 
  Info,
  CheckCheck,
  Filter
} from "lucide-react";
import { toast } from "sonner";
import { INITIAL_NOTIFICATIONS } from "@/api/mockData";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState(() => [
    ...INITIAL_NOTIFICATIONS,
    {
      id: "notif-05",
      type: "finance_update",
      title: "Financing Pre-Approval Granted",
      message: "Chase Auto Finance approved your pre-qualification for up to $95,000 at 5.49% APR.",
      link: "/FinancingTools",
      read: false,
      created_date: "2025-02-05T09:15:00Z"
    },
    {
      id: "notif-06",
      type: "escrow_update",
      title: "Escrow Deposit Confirmed",
      message: "Bonded escrow deposit of $49,000 for the BMW M4 swap has been verified in vault.",
      link: "/Agreements",
      read: false,
      created_date: "2025-02-04T16:45:00Z"
    },
    {
      id: "notif-07",
      type: "chat_message",
      title: "New Chat Message from Sarah Jenkins",
      message: "Sarah sent an update regarding the inspection report on the 2025 AMG G63.",
      link: "/Messages",
      read: true,
      created_date: "2025-02-03T14:10:00Z"
    },
    {
      id: "notif-08",
      type: "system",
      title: "Platform Security Update",
      message: "Two-factor authentication is now active on your SwapeX account.",
      link: "/Profile",
      read: true,
      created_date: "2025-02-01T08:00:00Z"
    }
  ]);

  const [activeFilter, setActiveFilter] = useState("all");

  const filterCategories = [
    { id: "all", label: "All", count: notifications.length },
    { id: "offer_update", label: "Offer Updates", icon: Repeat },
    { id: "swap_request", label: "Swap Requests", icon: Car },
    { id: "vehicle_match", label: "Vehicle Matches", icon: Car },
    { id: "price_drop", label: "Price Drops", icon: TrendingDown },
    { id: "finance_update", label: "Finance", icon: CreditCard },
    { id: "escrow_update", label: "Escrow", icon: ShieldCheck },
    { id: "chat_message", label: "Messages", icon: MessageSquare },
    { id: "system", label: "System", icon: Info },
  ];

  const getIconForType = (type) => {
    switch (type) {
      case "offer_update": return { icon: Repeat, color: "text-amber-400 bg-amber-500/10 border-amber-500/20" };
      case "swap_request": return { icon: Car, color: "text-blue-400 bg-blue-500/10 border-blue-500/20" };
      case "vehicle_match": return { icon: Car, color: "text-purple-400 bg-purple-500/10 border-purple-500/20" };
      case "price_drop": return { icon: TrendingDown, color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" };
      case "finance_update": return { icon: CreditCard, color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20" };
      case "escrow_update": return { icon: ShieldCheck, color: "text-teal-400 bg-teal-500/10 border-teal-500/20" };
      case "chat_message": return { icon: MessageSquare, color: "text-amber-400 bg-amber-500/10 border-amber-500/20" };
      default: return { icon: Info, color: "text-neutral-400 bg-white/[0.05] border-white/10" };
    }
  };

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
    toast.success("All notifications marked as read");
  };

  const markSingleAsRead = (id) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const deleteNotification = (id) => {
    setNotifications(notifications.filter(n => n.id !== id));
    toast.success("Notification dismissed");
  };

  const filteredNotifications = notifications.filter(n => {
    if (activeFilter === "all") return true;
    return n.type === activeFilter;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="min-h-screen bg-[#08090c] text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-500/10 text-amber-400 rounded-xl flex items-center justify-center border border-amber-500/20">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold text-white">Notifications Center</h1>
                <p className="text-neutral-400 text-xs mt-0.5">
                  {unreadCount > 0 ? `You have ${unreadCount} unread alert${unreadCount > 1 ? 's' : ''}` : 'All caught up!'}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={markAllAsRead} className="border-white/10 text-neutral-300 hover:text-white">
              <CheckCheck className="w-4 h-4 mr-1.5" /> Mark All as Read
            </Button>
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap gap-2">
          {filterCategories.map((cat) => {
            const count = cat.id === 'all' ? notifications.length : notifications.filter(n => n.type === cat.id).length;
            if (count === 0 && cat.id !== 'all') return null;

            return (
              <Button
                key={cat.id}
                size="sm"
                variant="ghost"
                onClick={() => setActiveFilter(cat.id)}
                className={`rounded-xl text-xs font-semibold px-3 py-1.5 transition-all ${
                  activeFilter === cat.id
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                    : 'bg-[#0b0c10] text-neutral-400 hover:text-white border border-white/10'
                }`}
              >
                {cat.label} ({count})
              </Button>
            );
          })}
        </div>

        {/* Notifications List */}
        {filteredNotifications.length === 0 ? (
          <Card className="bg-[#0b0c10]/80 border-white/10 text-center py-16">
            <CardContent className="space-y-3">
              <Bell className="w-12 h-12 text-slate-700 mx-auto" />
              <h3 className="text-lg font-bold text-white">No Notifications in this Category</h3>
              <p className="text-xs text-neutral-400">All alerts and updates will appear here in real-time.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {filteredNotifications.map((notif) => {
              const { icon: Icon, color } = getIconForType(notif.type);

              return (
                <Card
                  key={notif.id}
                  className={`border transition-all rounded-2xl ${
                    !notif.read 
                      ? 'bg-gradient-to-r from-slate-900 via-slate-900 to-slate-900/70 border-amber-500/40 shadow-lg' 
                      : 'bg-white/[0.03] border-white/10'
                  }`}
                >
                  <CardContent className="p-4 sm:p-5 flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 border ${color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="text-sm font-bold text-white">{notif.title}</h3>
                          {!notif.read && (
                            <span className="w-2 h-2 rounded-full bg-amber-400" />
                          )}
                          <span className="text-[10px] text-neutral-500">
                            {new Date(notif.created_date).toLocaleDateString()} at {new Date(notif.created_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        
                        <p className="text-xs text-neutral-300 leading-relaxed max-w-2xl">
                          {notif.message}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      {notif.link && (
                        <Link to={notif.link} onClick={() => markSingleAsRead(notif.id)}>
                          <Button size="sm" className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs">
                            View <ArrowRight className="w-3.5 h-3.5 ml-1" />
                          </Button>
                        </Link>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteNotification(notif.id)}
                        className="text-neutral-500 hover:text-red-400 h-8 w-8"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
