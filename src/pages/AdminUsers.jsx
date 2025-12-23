import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Search, Ban, CheckCircle, Shield } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { createPageUrl } from "@/utils";

export default function AdminUsers() {
  const [user, setUser] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState(null);
  const [suspensionReason, setSuspensionReason] = useState("");
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      if (u && u.role !== 'admin') {
        window.location.href = createPageUrl("Dashboard");
      }
    }).catch(() => setUser(null));
  }, []);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => base44.asServiceRole.entities.User.list('-created_date'),
    enabled: !!user && user.role === 'admin',
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ userId, updates }) => {
      await base44.asServiceRole.entities.User.update(userId, updates);
      await base44.asServiceRole.entities.AuditLog.create({
        user_email: user.email,
        action: `user_${updates.account_status}_${userId}`,
        entity_type: 'User',
        entity_id: userId,
        details: updates,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-users']);
      setSelectedUser(null);
      setSuspensionReason("");
    },
  });

  const handleSuspendUser = async (targetUser) => {
    if (!suspensionReason) {
      alert('Please provide a suspension reason');
      return;
    }

    await updateUserMutation.mutateAsync({
      userId: targetUser.id,
      updates: {
        account_status: 'suspended',
        suspension_reason: suspensionReason,
      },
    });

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: targetUser.email,
      subject: "Account Suspended - CarSwap",
      body: `Your CarSwap account has been suspended.

Reason: ${suspensionReason}

If you believe this is an error, please contact support.`,
    });
  };

  const handleActivateUser = async (targetUser) => {
    await updateUserMutation.mutateAsync({
      userId: targetUser.id,
      updates: {
        account_status: 'active',
        suspension_reason: null,
      },
    });

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: targetUser.email,
      subject: "Account Reactivated - CarSwap",
      body: `Good news! Your CarSwap account has been reactivated.

You now have full access to your account.`,
    });
  };

  const filteredUsers = users.filter(u => {
    const searchMatch = !searchTerm || 
      u.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.full_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const statusMatch = statusFilter === "all" || u.account_status === statusFilter;
    
    return searchMatch && statusMatch;
  });

  if (!user || user.role !== 'admin') {
    return <div className="p-8">Access denied</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">User Management</h1>
          <p className="text-slate-600 text-lg">Manage user accounts and permissions</p>
        </div>

        <Card className="border-none shadow-lg mb-6">
          <CardContent className="p-6">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                <Input
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                  <SelectItem value="banned">Banned</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          {filteredUsers.map((targetUser) => (
            <Card key={targetUser.id} className="border-none shadow-lg">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-bold text-slate-900">{targetUser.full_name || 'Unnamed User'}</h3>
                      <Badge className={
                        targetUser.account_status === 'active' ? 'bg-emerald-100 text-emerald-800' :
                        targetUser.account_status === 'suspended' ? 'bg-red-100 text-red-800' :
                        'bg-slate-100 text-slate-800'
                      }>
                        {targetUser.account_status || 'active'}
                      </Badge>
                      {targetUser.role === 'admin' && (
                        <Badge className="bg-purple-100 text-purple-800">
                          <Shield className="w-3 h-3 mr-1" />
                          Admin
                        </Badge>
                      )}
                    </div>
                    <p className="text-slate-600 mb-3">{targetUser.email}</p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-slate-500">Exchange</p>
                        <p className="font-medium text-slate-900">{targetUser.membership_status || 'None'}</p>
                      </div>
                      <div>
                        <p className="text-slate-500">Marketplace</p>
                        <p className="font-medium text-slate-900">{targetUser.marketplace_membership_status || 'None'}</p>
                      </div>
                      <div>
                        <p className="text-slate-500">Customer ID (Exchange)</p>
                        <p className="font-medium text-slate-900">{targetUser.customer_id_exchange || 'N/A'}</p>
                      </div>
                      <div>
                        <p className="text-slate-500">Customer ID (Marketplace)</p>
                        <p className="font-medium text-slate-900">{targetUser.customer_id_marketplace || 'N/A'}</p>
                      </div>
                    </div>

                    {targetUser.suspension_reason && (
                      <Alert variant="destructive" className="mt-4">
                        <AlertDescription>
                          <strong>Suspension Reason:</strong> {targetUser.suspension_reason}
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>

                  <div className="flex gap-2 ml-4">
                    {(targetUser.account_status === 'active' || !targetUser.account_status) ? (
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="destructive" size="sm">
                            <Ban className="w-4 h-4 mr-2" />
                            Suspend
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Suspend User Account</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <Alert variant="destructive">
                              <AlertDescription>
                                This will immediately suspend the user's account and revoke all access.
                              </AlertDescription>
                            </Alert>
                            <div>
                              <Label htmlFor="reason">Suspension Reason</Label>
                              <Textarea
                                id="reason"
                                value={suspensionReason}
                                onChange={(e) => setSuspensionReason(e.target.value)}
                                placeholder="Enter reason for suspension..."
                                rows={4}
                                className="mt-1"
                              />
                            </div>
                            <Button
                              onClick={() => handleSuspendUser(targetUser)}
                              disabled={updateUserMutation.isPending}
                              variant="destructive"
                              className="w-full"
                            >
                              {updateUserMutation.isPending ? 'Suspending...' : 'Confirm Suspension'}
                            </Button>
                          </div>
                        </DialogContent>
                      </Dialog>
                    ) : (
                      <Button
                        onClick={() => handleActivateUser(targetUser)}
                        disabled={updateUserMutation.isPending}
                        size="sm"
                        className="bg-emerald-600 hover:bg-emerald-700"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Activate
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}