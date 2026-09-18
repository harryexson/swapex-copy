import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { createPageUrl } from "@/utils";
import {
  AlertTriangle,
  Search,
  Clock,
  CheckCircle2,
  User,
  ChevronRight,
  Scale,
  AlertCircle,
  Eye
} from "lucide-react";

export default function AdminDisputes() {
  const [user, setUser] = useState(null);
  const [selectedDispute, setSelectedDispute] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showResolutionDialog, setShowResolutionDialog] = useState(false);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      if (u && u.role !== 'admin') {
        window.location.href = createPageUrl("Dashboard");
      }
    });
  }, []);

  const { data: disputes = [], isLoading } = useQuery({
    queryKey: ['disputes'],
    queryFn: () => base44.entities.Dispute.list('-created_date'),
  });

  const updateDisputeMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Dispute.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['disputes']);
      setShowResolutionDialog(false);
    },
  });

  const filteredDisputes = disputes.filter(d => {
    const matchesStatus = statusFilter === "all" || d.status === statusFilter;
    const matchesSearch = !searchTerm || 
      d.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.reporter_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.reported_user_email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.dispute_number?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const getStatusBadge = (status) => {
    const styles = {
      open: "bg-blue-100 text-blue-800",
      under_review: "bg-amber-100 text-amber-800",
      awaiting_response: "bg-purple-100 text-purple-800",
      mediation: "bg-indigo-100 text-indigo-800",
      resolved: "bg-emerald-100 text-emerald-800",
      escalated: "bg-red-100 text-red-800",
      closed: "bg-white/[0.05] text-neutral-200",
    };
    return <Badge className={styles[status] || styles.open}>{status?.replace(/_/g, ' ')}</Badge>;
  };

  const getSeverityBadge = (severity) => {
    const styles = {
      low: "bg-white/[0.05] text-neutral-300",
      medium: "bg-amber-100 text-amber-700",
      high: "bg-orange-100 text-orange-700",
      critical: "bg-red-100 text-red-700",
    };
    return <Badge className={styles[severity] || styles.medium}>{severity}</Badge>;
  };

  const handleStatusChange = async (disputeId, newStatus) => {
    const dispute = disputes.find(d => d.id === disputeId);
    const timeline = dispute.timeline || [];
    timeline.push({
      action: `Status changed to ${newStatus}`,
      actor_email: user.email,
      timestamp: new Date().toISOString(),
    });
    await updateDisputeMutation.mutateAsync({
      id: disputeId,
      data: { status: newStatus, timeline },
    });
  };

  const handleAssign = async (disputeId) => {
    const dispute = disputes.find(d => d.id === disputeId);
    const timeline = dispute.timeline || [];
    timeline.push({
      action: `Assigned to ${user.email}`,
      actor_email: user.email,
      timestamp: new Date().toISOString(),
    });
    await updateDisputeMutation.mutateAsync({
      id: disputeId,
      data: { assigned_to: user.email, status: 'under_review', timeline },
    });
  };

  const stats = {
    open: disputes.filter(d => d.status === 'open').length,
    underReview: disputes.filter(d => d.status === 'under_review').length,
    critical: disputes.filter(d => d.severity === 'critical' && d.status !== 'resolved' && d.status !== 'closed').length,
    resolved: disputes.filter(d => d.status === 'resolved').length,
  };

  if (!user || user.role !== 'admin') {
    return <div className="min-h-screen flex items-center justify-center"><p>Access denied</p></div>;
  }

  return (
    <div className="min-h-screen bg-[#08090c] p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Scale className="w-8 h-8 text-amber-600" />
              Dispute Resolution Center
            </h1>
            <p className="text-neutral-400 mt-1">Manage and resolve user conflicts</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          <Card className="border-none shadow-lg bg-blue-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-600 font-medium">Open Disputes</p>
                  <p className="text-3xl font-bold text-blue-900">{stats.open}</p>
                </div>
                <AlertCircle className="w-10 h-10 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-lg bg-amber-400/10">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-amber-600 font-medium">Under Review</p>
                  <p className="text-3xl font-bold text-amber-900">{stats.underReview}</p>
                </div>
                <Clock className="w-10 h-10 text-amber-500" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-none shadow-lg bg-red-50">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-red-600 font-medium">Critical</p>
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
                  <p className="text-sm text-emerald-600 font-medium">Resolved</p>
                  <p className="text-3xl font-bold text-emerald-900">{stats.resolved}</p>
                </div>
                <CheckCircle2 className="w-10 h-10 text-emerald-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="border-none shadow-lg mb-6">
          <CardContent className="p-4">
            <div className="flex gap-4 items-center">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <Input
                  placeholder="Search by title, user email, or dispute number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="open">Open</SelectItem>
                  <SelectItem value="under_review">Under Review</SelectItem>
                  <SelectItem value="awaiting_response">Awaiting Response</SelectItem>
                  <SelectItem value="mediation">Mediation</SelectItem>
                  <SelectItem value="resolved">Resolved</SelectItem>
                  <SelectItem value="escalated">Escalated</SelectItem>
                  <SelectItem value="closed">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Disputes List */}
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Card className="border-none shadow-lg">
              <CardHeader>
                <CardTitle>Disputes ({filteredDisputes.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    {[1,2,3].map(i => <Skeleton key={i} className="h-24" />)}
                  </div>
                ) : filteredDisputes.length === 0 ? (
                  <div className="text-center py-12 text-neutral-500">
                    <Scale className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>No disputes found</p>
                  </div>
                ) : (
                  <ScrollArea className="h-[600px]">
                    <div className="space-y-3">
                      {filteredDisputes.map(dispute => (
                        <div
                          key={dispute.id}
                          onClick={() => setSelectedDispute(dispute)}
                          className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                            selectedDispute?.id === dispute.id 
                              ? 'border-amber-500 bg-amber-400/10' 
                              : 'border-white/10 hover:border-white/15 bg-white/[0.04]'
                          }`}
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div>
                              <p className="font-semibold text-white">{dispute.title}</p>
                              <p className="text-xs text-neutral-500 font-mono">{dispute.dispute_number || dispute.id?.slice(0,8)}</p>
                            </div>
                            <div className="flex gap-2">
                              {getSeverityBadge(dispute.severity)}
                              {getStatusBadge(dispute.status)}
                            </div>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-neutral-400">
                            <span className="flex items-center gap-1">
                              <User className="w-3 h-3" />
                              {dispute.reporter_email?.split('@')[0]}
                            </span>
                            <ChevronRight className="w-3 h-3" />
                            <span>{dispute.reported_user_email?.split('@')[0]}</span>
                            <Badge variant="outline" className="ml-auto">{dispute.category?.replace(/_/g, ' ')}</Badge>
                          </div>
                          <p className="text-xs text-neutral-500 mt-2">
                            {new Date(dispute.created_date).toLocaleDateString()}
                            {dispute.assigned_to && ` • Assigned to ${dispute.assigned_to.split('@')[0]}`}
                          </p>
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
            {selectedDispute ? (
              <Card className="border-none shadow-lg sticky top-8">
                <CardHeader className="border-b">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Dispute Details</CardTitle>
                    {getStatusBadge(selectedDispute.status)}
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-bold text-white text-lg">{selectedDispute.title}</h3>
                      <div className="flex gap-2 mt-2">
                        {getSeverityBadge(selectedDispute.severity)}
                        <Badge variant="outline">{selectedDispute.transaction_type}</Badge>
                        <Badge variant="outline">{selectedDispute.category?.replace(/_/g, ' ')}</Badge>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 p-4 bg-[#08090c] rounded-lg">
                      <div>
                        <p className="text-xs text-neutral-500">Reporter</p>
                        <p className="font-medium text-sm">{selectedDispute.reporter_email}</p>
                      </div>
                      <div>
                        <p className="text-xs text-neutral-500">Reported User</p>
                        <p className="font-medium text-sm">{selectedDispute.reported_user_email}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-neutral-500 mb-1">Description</p>
                      <p className="text-sm text-neutral-300 bg-[#08090c] p-3 rounded-lg">
                        {selectedDispute.description}
                      </p>
                    </div>

                    {selectedDispute.evidence?.length > 0 && (
                      <div>
                        <p className="text-xs text-neutral-500 mb-2">Evidence ({selectedDispute.evidence.length} files)</p>
                        <div className="flex flex-wrap gap-2">
                          {selectedDispute.evidence.map((e, i) => (
                            <a key={i} href={e.url} target="_blank" rel="noreferrer" className="text-blue-600 text-sm underline">
                              {e.type || 'File'} {i+1}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedDispute.timeline?.length > 0 && (
                      <div>
                        <p className="text-xs text-neutral-500 mb-2">Timeline</p>
                        <div className="space-y-2 max-h-40 overflow-y-auto">
                          {selectedDispute.timeline.map((t, i) => (
                            <div key={i} className="text-xs p-2 bg-[#08090c] rounded">
                              <p className="font-medium">{t.action}</p>
                              <p className="text-neutral-500">{new Date(t.timestamp).toLocaleString()}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="pt-4 border-t space-y-2">
                      {!selectedDispute.assigned_to && (
                        <Button onClick={() => handleAssign(selectedDispute.id)} className="w-full bg-blue-600 hover:bg-blue-700">
                          Assign to Me
                        </Button>
                      )}
                      
                      <Select onValueChange={(v) => handleStatusChange(selectedDispute.id, v)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Change Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="under_review">Under Review</SelectItem>
                          <SelectItem value="awaiting_response">Awaiting Response</SelectItem>
                          <SelectItem value="mediation">Mediation</SelectItem>
                          <SelectItem value="escalated">Escalate</SelectItem>
                        </SelectContent>
                      </Select>

                      <Button 
                        onClick={() => setShowResolutionDialog(true)} 
                        className="w-full bg-emerald-600 hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Resolve Dispute
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-none shadow-lg">
                <CardContent className="p-12 text-center text-neutral-500">
                  <Eye className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Select a dispute to view details</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Resolution Dialog */}
        <Dialog open={showResolutionDialog} onOpenChange={setShowResolutionDialog}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Resolve Dispute</DialogTitle>
            </DialogHeader>
            <ResolutionForm
              dispute={selectedDispute}
              userEmail={user?.email}
              onSubmit={async (data) => {
                const timeline = selectedDispute.timeline || [];
                timeline.push({
                  action: `Resolved - ${data.outcome}`,
                  actor_email: user.email,
                  details: data.summary,
                  timestamp: new Date().toISOString(),
                });
                await updateDisputeMutation.mutateAsync({
                  id: selectedDispute.id,
                  data: {
                    status: 'resolved',
                    resolution: {
                      ...data,
                      resolved_by: user.email,
                      resolved_at: new Date().toISOString(),
                    },
                    timeline,
                  },
                });
              }}
            />
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

function ResolutionForm({ dispute, userEmail, onSubmit }) {
  const [form, setForm] = useState({
    outcome: '',
    summary: '',
    actions_taken: [],
  });
  const [newAction, setNewAction] = useState('');

  const addAction = () => {
    if (newAction.trim()) {
      setForm({ ...form, actions_taken: [...form.actions_taken, newAction.trim()] });
      setNewAction('');
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <Label>Resolution Outcome</Label>
        <Select value={form.outcome} onValueChange={(v) => setForm({ ...form, outcome: v })}>
          <SelectTrigger>
            <SelectValue placeholder="Select outcome" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="favor_reporter">In Favor of Reporter</SelectItem>
            <SelectItem value="favor_reported">In Favor of Reported User</SelectItem>
            <SelectItem value="mutual_agreement">Mutual Agreement</SelectItem>
            <SelectItem value="no_action">No Action Required</SelectItem>
            <SelectItem value="escalated_external">Escalated Externally</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label>Resolution Summary</Label>
        <Textarea
          value={form.summary}
          onChange={(e) => setForm({ ...form, summary: e.target.value })}
          placeholder="Describe the resolution and reasoning..."
          rows={4}
        />
      </div>

      <div>
        <Label>Actions Taken</Label>
        <div className="flex gap-2 mb-2">
          <Input
            value={newAction}
            onChange={(e) => setNewAction(e.target.value)}
            placeholder="Add action taken..."
            onKeyPress={(e) => e.key === 'Enter' && addAction()}
          />
          <Button type="button" onClick={addAction} variant="outline">Add</Button>
        </div>
        {form.actions_taken.length > 0 && (
          <div className="space-y-1">
            {form.actions_taken.map((a, i) => (
              <Badge key={i} variant="outline" className="mr-2">{a}</Badge>
            ))}
          </div>
        )}
      </div>

      <Button 
        onClick={() => onSubmit(form)} 
        disabled={!form.outcome || !form.summary}
        className="w-full bg-emerald-600 hover:bg-emerald-700"
      >
        Submit Resolution
      </Button>
    </div>
  );
}