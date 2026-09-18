import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { createPageUrl } from "@/utils";
import {
  Shield,
  Search,
  Flag,
  User,
  AlertTriangle,
  CheckCircle2,
  Ban,
  Clock,
  Eye,
  Plus
} from "lucide-react";

export default function AdminModeration() {
  const [user, setUser] = useState(null);
  const [selectedFlag, setSelectedFlag] = useState(null);
  const [statusFilter, setStatusFilter] = useState("pending");
  const [typeFilter, setTypeFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showActionDialog, setShowActionDialog] = useState(false);
  const [showFlagDialog, setShowFlagDialog] = useState(false);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      if (u && u.role !== 'admin') {
        window.location.href = createPageUrl("Dashboard");
      }
    });
  }, []);

  const { data: flags = [], isLoading } = useQuery({
    queryKey: ['user-flags'],
    queryFn: () => base44.entities.UserFlag.list('-created_date'),
  });

  const { data: allUsers = [] } = useQuery({
    queryKey: ['all-users'],
    queryFn: () => base44.entities.User.list(),
  });

  const updateFlagMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.UserFlag.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['user-flags']);
      setShowActionDialog(false);
    },
  });

  const createFlagMutation = useMutation({
    mutationFn: (data) => base44.entities.UserFlag.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries(['user-flags']);
      setShowFlagDialog(false);
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.User.update(id, data),
    onSuccess: () => queryClient.invalidateQueries(['all-users']),
  });

  const filteredFlags = flags.filter(f => {
    const matchesStatus = statusFilter === "all" || f.status === statusFilter;
    const matchesType = typeFilter === "all" || f.flag_type === typeFilter;
    const matchesSearch = !searchTerm || 
      f.flagged_user_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.reason?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesType && matchesSearch;
  });

  const getSeverityBadge = (severity) => {
    const styles = {
      warning: "bg-yellow-100 text-yellow-800",
      moderate: "bg-amber-100 text-amber-800",
      severe: "bg-orange-100 text-orange-800",
      critical: "bg-red-100 text-red-800",
    };
    return <Badge className={styles[severity] || styles.moderate}>{severity}</Badge>;
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: "bg-blue-100 text-blue-800",
      investigating: "bg-amber-100 text-amber-800",
      confirmed: "bg-red-100 text-red-800",
      dismissed: "bg-white/[0.05] text-neutral-200",
      actioned: "bg-emerald-100 text-emerald-800",
    };
    return <Badge className={styles[status] || styles.pending}>{status}</Badge>;
  };

  const handleTakeAction = async (flagId, action, details) => {
    await updateFlagMutation.mutateAsync({
      id: flagId,
      data: {
        status: 'actioned',
        action_taken: action,
        action_details: details,
        reviewed_by: user.email,
        reviewed_at: new Date().toISOString(),
      },
    });

    // Update user account_status if action is suspension or ban
    const flag = flags.find(f => f.id === flagId);
    if (flag && (action === 'temporary_suspension' || action === 'permanent_ban')) {
      const targetUser = allUsers.find(u => u.email === flag.flagged_user_email);
      if (targetUser) {
        await updateUserMutation.mutateAsync({
          id: targetUser.id,
          data: { 
            account_status: action === 'permanent_ban' ? 'banned' : 'suspended',
            suspension_reason: details,
            suspended_at: new Date().toISOString(),
          },
        });
      }
    }
  };

  const stats = {
    pending: flags.filter(f => f.status === 'pending').length,
    investigating: flags.filter(f => f.status === 'investigating').length,
    critical: flags.filter(f => f.severity === 'critical' && f.status !== 'actioned' && f.status !== 'dismissed').length,
    actioned: flags.filter(f => f.status === 'actioned').length,
  };

  // Group flags by user for user view
  const userFlagCounts = flags.reduce((acc, flag) => {
    const email = flag.flagged_user_email;
    if (!acc[email]) acc[email] = { email, flags: [], count: 0, severity: 'warning' };
    acc[email].flags.push(flag);
    acc[email].count++;
    if (flag.severity === 'critical') acc[email].severity = 'critical';
    else if (flag.severity === 'severe' && acc[email].severity !== 'critical') acc[email].severity = 'severe';
    return acc;
  }, {});
  const flaggedUsers = Object.values(userFlagCounts).sort((a, b) => b.count - a.count);

  if (!user || user.role !== 'admin') {
    return <div className="min-h-screen flex items-center justify-center"><p>Access denied</p></div>;
  }

  return (
    <div className="min-h-screen bg-[#08090c] p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Shield className="w-8 h-8 text-amber-600" />
              User Moderation
            </h1>
            <p className="text-neutral-400 mt-1">Flag and moderate user accounts for community safety</p>
          </div>
          <Dialog open={showFlagDialog} onOpenChange={setShowFlagDialog}>
            <DialogTrigger asChild>
              <Button className="bg-amber-500 hover:bg-amber-600">
                <Plus className="w-4 h-4 mr-2" />
                Create Flag
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Create User Flag</DialogTitle>
              </DialogHeader>
              <CreateFlagForm 
                users={allUsers} 
                adminEmail={user?.email}
                onSubmit={(data) => createFlagMutation.mutate(data)} 
              />
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <Card className="border-none shadow-lg bg-blue-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600 font-medium">Pending Review</p>
                  <p className="text-3xl font-bold text-blue-900">{stats.pending}</p>
                </div>
                <Clock className="w-10 h-10 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-lg bg-amber-400/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-amber-600 font-medium">Investigating</p>
                  <p className="text-3xl font-bold text-amber-900">{stats.investigating}</p>
                </div>
                <Eye className="w-10 h-10 text-amber-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-lg bg-red-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-red-600 font-medium">Critical Flags</p>
                  <p className="text-3xl font-bold text-red-900">{stats.critical}</p>
                </div>
                <AlertTriangle className="w-10 h-10 text-red-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-lg bg-emerald-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-emerald-600 font-medium">Actioned</p>
                  <p className="text-3xl font-bold text-emerald-900">{stats.actioned}</p>
                </div>
                <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="flags" className="space-y-6">
          <TabsList>
            <TabsTrigger value="flags">All Flags</TabsTrigger>
            <TabsTrigger value="users">Flagged Users</TabsTrigger>
          </TabsList>

          <TabsContent value="flags">
            {/* Filters */}
            <Card className="border-none shadow-lg mb-6">
              <CardContent className="p-4">
                <div className="flex gap-4 items-center">
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                    <Input
                      placeholder="Search by user email or reason..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="investigating">Investigating</SelectItem>
                      <SelectItem value="confirmed">Confirmed</SelectItem>
                      <SelectItem value="dismissed">Dismissed</SelectItem>
                      <SelectItem value="actioned">Actioned</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Flag Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="suspicious_activity">Suspicious Activity</SelectItem>
                      <SelectItem value="fraud_attempt">Fraud Attempt</SelectItem>
                      <SelectItem value="harassment">Harassment</SelectItem>
                      <SelectItem value="spam">Spam</SelectItem>
                      <SelectItem value="fake_listing">Fake Listing</SelectItem>
                      <SelectItem value="identity_concern">Identity Concern</SelectItem>
                      <SelectItem value="payment_fraud">Payment Fraud</SelectItem>
                      <SelectItem value="multiple_accounts">Multiple Accounts</SelectItem>
                      <SelectItem value="terms_violation">Terms Violation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Flags List */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card className="border-none shadow-lg">
                  <CardHeader>
                    <CardTitle>Flags ({filteredFlags.length})</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {isLoading ? (
                      <div className="space-y-4">
                        {[1,2,3].map(i => <Skeleton key={i} className="h-20" />)}
                      </div>
                    ) : filteredFlags.length === 0 ? (
                      <div className="text-center py-12 text-neutral-500">
                        <Flag className="w-12 h-12 mx-auto mb-4 opacity-50" />
                        <p>No flags found</p>
                      </div>
                    ) : (
                      <ScrollArea className="h-[500px]">
                        <div className="space-y-3">
                          {filteredFlags.map(flag => (
                            <div
                              key={flag.id}
                              onClick={() => setSelectedFlag(flag)}
                              className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                                selectedFlag?.id === flag.id 
                                  ? 'border-amber-500 bg-amber-400/10' 
                                  : 'border-white/10 hover:border-white/15 bg-white/[0.04]'
                              }`}
                            >
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <Flag className="w-4 h-4 text-red-500" />
                                  <span className="font-medium">{flag.flagged_user_email}</span>
                                </div>
                                <div className="flex gap-2">
                                  {getSeverityBadge(flag.severity)}
                                  {getStatusBadge(flag.status)}
                                </div>
                              </div>
                              <p className="text-sm text-neutral-400 mb-2">{flag.reason?.slice(0, 100)}...</p>
                              <div className="flex items-center justify-between text-xs text-neutral-500">
                                <Badge variant="outline">{flag.flag_type?.replace(/_/g, ' ')}</Badge>
                                <span>{new Date(flag.created_date).toLocaleDateString()}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* Detail Panel */}
              <div>
                {selectedFlag ? (
                  <Card className="border-none shadow-lg sticky top-8">
                    <CardHeader className="border-b">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-lg">Flag Details</CardTitle>
                        {getStatusBadge(selectedFlag.status)}
                      </div>
                    </CardHeader>
                    <CardContent className="p-6 space-y-4">
                      <div className="p-4 bg-[#08090c] rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <User className="w-4 h-4 text-neutral-500" />
                          <span className="font-medium">{selectedFlag.flagged_user_email}</span>
                        </div>
                        <div className="flex gap-2">
                          {getSeverityBadge(selectedFlag.severity)}
                          <Badge variant="outline">{selectedFlag.flag_type?.replace(/_/g, ' ')}</Badge>
                        </div>
                      </div>

                      <div>
                        <p className="text-xs text-neutral-500 mb-1">Reason</p>
                        <p className="text-sm text-neutral-300 bg-[#08090c] p-3 rounded-lg">{selectedFlag.reason}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-xs text-neutral-500">Reported By</p>
                          <p className="font-medium">{selectedFlag.reporter_email || 'System'}</p>
                        </div>
                        <div>
                          <p className="text-xs text-neutral-500">Date</p>
                          <p className="font-medium">{new Date(selectedFlag.created_date).toLocaleDateString()}</p>
                        </div>
                      </div>

                      {selectedFlag.action_taken && (
                        <Alert className="bg-emerald-50 border-emerald-200">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <AlertDescription>
                            <strong>Action:</strong> {selectedFlag.action_taken?.replace(/_/g, ' ')}
                            <br />
                            <span className="text-xs">{selectedFlag.action_details}</span>
                          </AlertDescription>
                        </Alert>
                      )}

                      {selectedFlag.status !== 'actioned' && selectedFlag.status !== 'dismissed' && (
                        <div className="pt-4 border-t space-y-2">
                          <Select onValueChange={(v) => updateFlagMutation.mutate({ id: selectedFlag.id, data: { status: v } })}>
                            <SelectTrigger>
                              <SelectValue placeholder="Update Status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="investigating">Mark Investigating</SelectItem>
                              <SelectItem value="confirmed">Confirm Flag</SelectItem>
                              <SelectItem value="dismissed">Dismiss</SelectItem>
                            </SelectContent>
                          </Select>

                          <Button 
                            onClick={() => setShowActionDialog(true)} 
                            className="w-full bg-red-600 hover:bg-red-700"
                          >
                            <Ban className="w-4 h-4 mr-2" />
                            Take Action
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ) : (
                  <Card className="border-none shadow-lg">
                    <CardContent className="p-12 text-center text-neutral-500">
                      <Eye className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Select a flag to view details</p>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="users">
            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle>Flagged Users ({flaggedUsers.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {flaggedUsers.length === 0 ? (
                  <div className="text-center py-12 text-neutral-500">
                    <User className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No flagged users</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {flaggedUsers.map(u => (
                      <div key={u.email} className="p-4 bg-white/[0.04] rounded-xl border border-white/10">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                              <User className="w-5 h-5 text-red-600" />
                            </div>
                            <div>
                              <p className="font-medium">{u.email}</p>
                              <p className="text-xs text-neutral-500">{u.count} flag(s)</p>
                            </div>
                          </div>
                          {getSeverityBadge(u.severity)}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {u.flags.map((f, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              {f.flag_type?.replace(/_/g, ' ')}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Action Dialog */}
        <Dialog open={showActionDialog} onOpenChange={setShowActionDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Take Action on User</DialogTitle>
            </DialogHeader>
            <ActionForm
              flag={selectedFlag}
              onSubmit={(action, details) => handleTakeAction(selectedFlag.id, action, details)}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

function CreateFlagForm({ users, adminEmail, onSubmit }) {
  const [form, setForm] = useState({
    flagged_user_email: '',
    flag_type: '',
    severity: 'moderate',
    reason: '',
    reporter_email: adminEmail,
  });

  return (
    <div className="space-y-4">
      <div>
        <Label>User to Flag</Label>
        <Select value={form.flagged_user_email} onValueChange={(v) => setForm({ ...form, flagged_user_email: v })}>
          <SelectTrigger>
            <SelectValue placeholder="Select user" />
          </SelectTrigger>
          <SelectContent>
            {users.map(u => (
              <SelectItem key={u.id} value={u.email}>{u.email}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Flag Type</Label>
        <Select value={form.flag_type} onValueChange={(v) => setForm({ ...form, flag_type: v })}>
          <SelectTrigger>
            <SelectValue placeholder="Select type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="suspicious_activity">Suspicious Activity</SelectItem>
            <SelectItem value="fraud_attempt">Fraud Attempt</SelectItem>
            <SelectItem value="harassment">Harassment</SelectItem>
            <SelectItem value="spam">Spam</SelectItem>
            <SelectItem value="fake_listing">Fake Listing</SelectItem>
            <SelectItem value="identity_concern">Identity Concern</SelectItem>
            <SelectItem value="payment_fraud">Payment Fraud</SelectItem>
            <SelectItem value="multiple_accounts">Multiple Accounts</SelectItem>
            <SelectItem value="terms_violation">Terms Violation</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Severity</Label>
        <Select value={form.severity} onValueChange={(v) => setForm({ ...form, severity: v })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="warning">Warning</SelectItem>
            <SelectItem value="moderate">Moderate</SelectItem>
            <SelectItem value="severe">Severe</SelectItem>
            <SelectItem value="critical">Critical</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Reason</Label>
        <Textarea
          value={form.reason}
          onChange={(e) => setForm({ ...form, reason: e.target.value })}
          placeholder="Detailed reason for flagging..."
          rows={3}
        />
      </div>
      <Button 
        onClick={() => onSubmit(form)} 
        disabled={!form.flagged_user_email || !form.flag_type || !form.reason}
        className="w-full bg-amber-500 hover:bg-amber-600"
      >
        Create Flag
      </Button>
    </div>
  );
}

function ActionForm({ flag, onSubmit }) {
  const [action, setAction] = useState('');
  const [details, setDetails] = useState('');

  return (
    <div className="space-y-4">
      <Alert className="bg-red-50 border-red-200">
        <AlertTriangle className="w-4 h-4 text-red-600" />
        <AlertDescription>
          Taking action against <strong>{flag?.flagged_user_email}</strong>
        </AlertDescription>
      </Alert>
      <div>
        <Label>Action</Label>
        <Select value={action} onValueChange={setAction}>
          <SelectTrigger>
            <SelectValue placeholder="Select action" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="warning_issued">Issue Warning</SelectItem>
            <SelectItem value="listing_removed">Remove Listing</SelectItem>
            <SelectItem value="account_restricted">Restrict Account</SelectItem>
            <SelectItem value="temporary_suspension">Temporary Suspension</SelectItem>
            <SelectItem value="permanent_ban">Permanent Ban</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>Details</Label>
        <Textarea
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Explain the action being taken..."
          rows={3}
        />
      </div>
      <Button 
        onClick={() => onSubmit(action, details)} 
        disabled={!action || !details}
        className="w-full bg-red-600 hover:bg-red-700"
      >
        Confirm Action
      </Button>
    </div>
  );
}