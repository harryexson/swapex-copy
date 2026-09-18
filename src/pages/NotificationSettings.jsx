import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Bell, Mail, MessageSquare, FileText, Clock, Heart, RefreshCw, Check } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export default function NotificationSettingsPage() {
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  const { data: preferences, isLoading } = useQuery({
    queryKey: ['notification-preferences', user?.email],
    queryFn: async () => {
      const prefs = await base44.entities.NotificationPreference.filter({ 
        user_email: user.email 
      });
      if (prefs.length === 0) {
        // Create default preferences
        const defaultPrefs = await base44.entities.NotificationPreference.create({
          user_email: user.email,
          email_notifications: true,
          new_offer_received: true,
          new_message_received: true,
          subscription_expiring: true,
          subscription_expired: true,
          wishlist_match: true,
          offer_status_update: true,
          agreement_updates: true
        });
        return defaultPrefs;
      }
      return prefs[0];
    },
    enabled: !!user?.email,
  });

  const updatePreferencesMutation = useMutation({
    mutationFn: async (updates) => {
      await base44.entities.NotificationPreference.update(preferences.id, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['notification-preferences']);
      toast.success('Preferences saved');
    },
    onError: () => {
      toast.error('Failed to save preferences');
    }
  });

  const handleToggle = (key, value) => {
    updatePreferencesMutation.mutate({ [key]: value });
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#08090c] p-8">
        <Skeleton className="h-96 max-w-2xl mx-auto" />
      </div>
    );
  }

  const notificationTypes = [
    {
      key: 'new_offer_received',
      icon: FileText,
      title: 'New Offers',
      description: 'Get notified when someone makes an offer on your vehicle'
    },
    {
      key: 'new_message_received',
      icon: MessageSquare,
      title: 'New Messages',
      description: 'Get notified when you receive a new message'
    },
    {
      key: 'offer_status_update',
      icon: RefreshCw,
      title: 'Offer Status Updates',
      description: 'Get notified when your offer is accepted or declined'
    },
    {
      key: 'agreement_updates',
      icon: Check,
      title: 'Agreement Updates',
      description: 'Get notified about agreement milestones and signatures'
    },
    {
      key: 'wishlist_match',
      icon: Heart,
      title: 'Wishlist Matches',
      description: 'Get notified when a vehicle matching your wishlist is listed'
    },
    {
      key: 'subscription_expiring',
      icon: Clock,
      title: 'Subscription Expiring',
      description: 'Get reminded before your subscription expires'
    },
    {
      key: 'subscription_expired',
      icon: Clock,
      title: 'Subscription Expired',
      description: 'Get notified when your subscription has expired'
    }
  ];

  return (
    <div className="min-h-screen bg-[#08090c] p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white flex items-center gap-3">
            <Bell className="w-8 h-8 text-amber-500" />
            Notification Settings
          </h1>
          <p className="text-neutral-400 mt-2">
            Manage how and when you receive notifications
          </p>
        </div>

        {isLoading ? (
          <Card className="border-none shadow-lg">
            <CardContent className="p-6 space-y-4">
              {[1, 2, 3, 4, 5].map(i => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Master Email Toggle */}
            <Card className="border-none shadow-lg mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5 text-blue-600" />
                  Email Notifications
                </CardTitle>
                <CardDescription>
                  Receive notifications via email
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="email-toggle" className="text-base font-medium">
                      Enable Email Notifications
                    </Label>
                    <p className="text-sm text-neutral-500 mt-1">
                      Turn this off to stop all email notifications
                    </p>
                  </div>
                  <Switch
                    id="email-toggle"
                    checked={preferences?.email_notifications ?? true}
                    onCheckedChange={(checked) => handleToggle('email_notifications', checked)}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Individual Notification Types */}
            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle>Notification Types</CardTitle>
                <CardDescription>
                  Choose which notifications you want to receive
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-1">
                {notificationTypes.map((type, index) => (
                  <React.Fragment key={type.key}>
                    <div className="flex items-center justify-between py-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 bg-white/[0.05] rounded-lg flex items-center justify-center flex-shrink-0">
                          <type.icon className="w-5 h-5 text-neutral-400" />
                        </div>
                        <div>
                          <Label htmlFor={type.key} className="text-base font-medium cursor-pointer">
                            {type.title}
                          </Label>
                          <p className="text-sm text-neutral-500 mt-0.5">
                            {type.description}
                          </p>
                        </div>
                      </div>
                      <Switch
                        id={type.key}
                        checked={preferences?.[type.key] ?? true}
                        onCheckedChange={(checked) => handleToggle(type.key, checked)}
                        disabled={!preferences?.email_notifications}
                      />
                    </div>
                    {index < notificationTypes.length - 1 && <Separator />}
                  </React.Fragment>
                ))}
              </CardContent>
            </Card>

            {!preferences?.email_notifications && (
              <p className="text-center text-sm text-neutral-500 mt-4">
                Enable email notifications above to customize individual notification types
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}