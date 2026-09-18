import React, { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Bell, MessageSquare, FileText, Heart, Clock, RefreshCw } from "lucide-react";

export default function RealTimeNotifications({ userEmail }) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!userEmail) return;

    let isActive = true;

    // Poll for new notifications every 15 seconds
    const interval = setInterval(async () => {
      if (!isActive) return;
      
      try {
        const notifications = await base44.entities.Notification.filter(
          { user_email: userEmail, read: false },
          '-created_date',
          5
        );

        if (!isActive) return;

        // Check if there are any very recent notifications (last 20 seconds)
        const recentThreshold = new Date(Date.now() - 20000).toISOString();
        const newNotifications = notifications.filter(n => n.created_date >= recentThreshold);

        // Show toast for new notifications
        newNotifications.forEach(notification => {
          const icon = getToastIcon(notification.type);
          
          toast(notification.title, {
            description: notification.message,
            duration: 5000,
            icon: icon,
            action: notification.link ? {
              label: 'View',
              onClick: () => window.location.href = notification.link
            } : undefined
          });
        });

        // Invalidate queries to refresh UI
        if (newNotifications.length > 0) {
          queryClient.invalidateQueries(['notifications']);
          queryClient.invalidateQueries(['unread-messages']);
        }
      } catch (error) {
        // Silently fail to avoid spamming console with network errors
        if (isActive && error?.message !== 'Network Error') {
          console.error('Real-time notification check error:', error);
        }
      }
    }, 15000);

    return () => {
      isActive = false;
      clearInterval(interval);
    };
  }, [userEmail, queryClient]);

  const getToastIcon = (type) => {
    const icons = {
      'new_offer': <FileText className="w-5 h-5 text-blue-600" />,
      'new_message': <MessageSquare className="w-5 h-5 text-emerald-600" />,
      'subscription_expiring': <Clock className="w-5 h-5 text-[#1FA87C]" />,
      'subscription_expired': <Clock className="w-5 h-5 text-red-600" />,
      'wishlist_match': <Heart className="w-5 h-5 text-pink-600" />,
      'offer_status': <RefreshCw className="w-5 h-5 text-purple-600" />,
      'price_drop': <Heart className="w-5 h-5 text-green-600" />,
      'saved_search_match': <Heart className="w-5 h-5 text-pink-600" />
    };
    return icons[type] || <Bell className="w-5 h-5 text-slate-600" />;
  };

  return null; // This is a non-visual component
}