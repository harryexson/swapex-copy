import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { DollarSign, FileText, Settings as SettingsIcon, Save } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { createPageUrl } from "@/utils";

export default function AdminSettings() {
  const [user, setUser] = useState(null);
  const [pricing, setPricing] = useState({
    exchange_price: 125,
    marketplace_price: 149,
    trial_days: 5,
  });
  const [terms, setTerms] = useState({
    version: "1.0",
    content: "",
    last_updated: new Date().toISOString(),
  });
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      if (u && u.role !== 'admin') {
        window.location.href = createPageUrl("Dashboard");
      }
    }).catch(() => setUser(null));
  }, []);

  const { data: settings = [] } = useQuery({
    queryKey: ['platform-settings'],
    queryFn: async () => {
      const data = await base44.asServiceRole.entities.PlatformSettings.list();
      const pricingSetting = data.find(s => s.setting_key === 'pricing');
      const termsSetting = data.find(s => s.setting_key === 'terms');
      
      if (pricingSetting) setPricing(pricingSetting.setting_value);
      if (termsSetting) setTerms(termsSetting.setting_value);
      
      return data;
    },
    enabled: !!user && user.role === 'admin',
  });

  const updateSettingMutation = useMutation({
    mutationFn: async ({ settingKey, category, value }) => {
      const existing = settings.find(s => s.setting_key === settingKey);
      
      const settingData = {
        setting_key: settingKey,
        setting_category: category,
        setting_value: value,
        last_modified_by: user.email,
        last_modified_at: new Date().toISOString(),
      };

      if (existing) {
        await base44.asServiceRole.entities.PlatformSettings.update(existing.id, settingData);
      } else {
        await base44.asServiceRole.entities.PlatformSettings.create(settingData);
      }

      await base44.asServiceRole.entities.AuditLog.create({
        user_email: user.email,
        action: `update_setting_${settingKey}`,
        entity_type: 'PlatformSettings',
        details: { setting_key: settingKey, new_value: value },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['platform-settings']);
      alert('Settings updated successfully');
    },
  });

  const handleSavePricing = async () => {
    await updateSettingMutation.mutateAsync({
      settingKey: 'pricing',
      category: 'pricing',
      value: pricing,
    });
  };

  const handleSaveTerms = async () => {
    await updateSettingMutation.mutateAsync({
      settingKey: 'terms',
      category: 'terms',
      value: {
        ...terms,
        last_updated: new Date().toISOString(),
      },
    });
  };

  if (!user || user.role !== 'admin') {
    return <div className="p-8">Access denied</div>;
  }

  return (
    <div className="min-h-screen bg-[#161616] p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Platform Settings</h1>
          <p className="text-neutral-400 text-lg">Configure pricing, terms, and platform features</p>
        </div>

        <Tabs defaultValue="pricing">
          <TabsList className="mb-6">
            <TabsTrigger value="pricing" className="gap-2">
              <DollarSign className="w-4 h-4" />
              Pricing
            </TabsTrigger>
            <TabsTrigger value="terms" className="gap-2">
              <FileText className="w-4 h-4" />
              Terms & Conditions
            </TabsTrigger>
            <TabsTrigger value="features" className="gap-2">
              <SettingsIcon className="w-4 h-4" />
              Features
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pricing">
            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle>Membership Pricing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert>
                  <AlertDescription>
                    Changes to pricing will only affect new signups. Existing users maintain their current pricing.
                  </AlertDescription>
                </Alert>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="exchangePrice">Exchange Membership Price</Label>
                    <div className="relative mt-1">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500">$</span>
                      <Input
                        id="exchangePrice"
                        type="number"
                        value={pricing.exchange_price}
                        onChange={(e) => setPricing({...pricing, exchange_price: parseFloat(e.target.value)})}
                        className="pl-8"
                      />
                    </div>
                    <p className="text-sm text-neutral-500 mt-1">One-time fee for exchange platform access</p>
                  </div>

                  <div>
                    <Label htmlFor="marketplacePrice">Premium Marketplace Price</Label>
                    <div className="relative mt-1">
                      <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-neutral-500">$</span>
                      <Input
                        id="marketplacePrice"
                        type="number"
                        value={pricing.marketplace_price}
                        onChange={(e) => setPricing({...pricing, marketplace_price: parseFloat(e.target.value)})}
                        className="pl-8"
                      />
                    </div>
                    <p className="text-sm text-neutral-500 mt-1">One-time fee for premium marketplace access</p>
                  </div>

                  <div>
                    <Label htmlFor="trialDays">Free Trial Period (Days)</Label>
                    <Input
                      id="trialDays"
                      type="number"
                      value={pricing.trial_days}
                      onChange={(e) => setPricing({...pricing, trial_days: parseInt(e.target.value)})}
                      className="mt-1"
                    />
                    <p className="text-sm text-neutral-500 mt-1">Number of days for free trial</p>
                  </div>
                </div>

                <Button
                  onClick={handleSavePricing}
                  disabled={updateSettingMutation.isPending}
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {updateSettingMutation.isPending ? 'Saving...' : 'Save Pricing Settings'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="terms">
            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle>Terms and Conditions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <Alert>
                  <AlertDescription>
                    Users will be required to accept updated terms before continuing to use the platform.
                  </AlertDescription>
                </Alert>

                <div>
                  <Label htmlFor="version">Version Number</Label>
                  <Input
                    id="version"
                    value={terms.version}
                    onChange={(e) => setTerms({...terms, version: e.target.value})}
                    placeholder="e.g., 2.0"
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label htmlFor="termsContent">Terms Content</Label>
                  <Textarea
                    id="termsContent"
                    value={terms.content}
                    onChange={(e) => setTerms({...terms, content: e.target.value})}
                    placeholder="Enter complete terms and conditions..."
                    rows={15}
                    className="mt-1 font-mono text-sm"
                  />
                  <p className="text-sm text-neutral-500 mt-1">
                    Last updated: {new Date(terms.last_updated).toLocaleString()}
                  </p>
                </div>

                <Button
                  onClick={handleSaveTerms}
                  disabled={updateSettingMutation.isPending}
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {updateSettingMutation.isPending ? 'Saving...' : 'Save Terms & Conditions'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="features">
            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle>Feature Flags</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-neutral-400">Feature management coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}