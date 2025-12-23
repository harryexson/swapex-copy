import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CheckCircle } from "lucide-react";
import { createPageUrl } from "@/utils";

export default function AdminRefunds() {
  const [user, setUser] = useState(null);
  const [selectedRefund, setSelectedRefund] = useState(null);
  const [notes, setNotes] = useState("");
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      if (u && u.role !== 'admin') {
        window.location.href = createPageUrl("Dashboard");
      }
    }).catch(() => setUser(null));
  }, []);

  const { data: refunds = [] } = useQuery({
    queryKey: ['admin-refunds'],
    queryFn: () => base44.asServiceRole.entities.Refund.filter({ status: 'pending' }),
    enabled: !!user && user.role === 'admin',
  });

  const processRefundMutation = useMutation({
    mutationFn: async ({ refundId, approved }) => {
      await base44.asServiceRole.entities.Refund.update(refundId, {
        status: approved ? 'approved' : 'denied',
        processed_by: user.email,
        processed_at: new Date().toISOString(),
        notes,
      });

      const refund = refunds.find(r => r.id === refundId);
      
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: refund.user_email,
        subject: `Refund Request ${approved ? 'Approved' : 'Denied'}`,
        body: `Your refund request has been ${approved ? 'approved' : 'denied'}.

Amount: $${refund.amount}
Platform: ${refund.platform}

${notes ? `Notes: ${notes}` : ''}

${approved ? 'You will receive your refund within 5-7 business days.' : ''}`,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-refunds']);
      setSelectedRefund(null);
      setNotes("");
    },
  });

  if (!user || user.role !== 'admin') {
    return <div className="p-8">Access denied</div>;
  }

  return (
    <div className="min-h-screen bg-slate-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Refund Requests</h1>
          <p className="text-slate-600 text-lg">Process membership refund requests</p>
        </div>

        <div className="space-y-4">
          {refunds.length === 0 ? (
            <Card className="border-none shadow-lg">
              <CardContent className="p-16 text-center">
                <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-slate-900 mb-2">No Pending Refunds</h3>
                <p className="text-slate-600">All refund requests have been processed</p>
              </CardContent>
            </Card>
          ) : (
            refunds.map((refund) => (
              <Card key={refund.id} className="border-none shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-slate-900">{refund.user_email}</h3>
                        <Badge className="bg-amber-100 text-amber-800">Pending</Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                        <div>
                          <p className="text-slate-500">Amount</p>
                          <p className="font-bold text-2xl text-slate-900">${refund.amount}</p>
                        </div>
                        <div>
                          <p className="text-slate-500">Platform</p>
                          <p className="font-medium text-slate-900 capitalize">{refund.platform}</p>
                        </div>
                      </div>
                      <div className="bg-slate-50 rounded-lg p-3">
                        <p className="text-sm font-medium text-slate-700 mb-1">Reason:</p>
                        <p className="text-slate-600">{refund.reason}</p>
                      </div>
                    </div>

                    <div className="flex gap-2 ml-4">
                      <Button
                        size="sm"
                        onClick={() => {
                          setSelectedRefund(refund);
                          setNotes("");
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Review
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {selectedRefund && (
          <Dialog open={!!selectedRefund} onOpenChange={() => setSelectedRefund(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Process Refund</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="bg-slate-50 rounded-lg p-4">
                  <p className="font-medium text-slate-900">Amount: ${selectedRefund.amount}</p>
                  <p className="text-slate-600">User: {selectedRefund.user_email}</p>
                </div>

                <div>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add processing notes (optional)..."
                    rows={4}
                  />
                </div>

                <div className="flex gap-3">
                  <Button
                    onClick={() => processRefundMutation.mutate({ refundId: selectedRefund.id, approved: false })}
                    disabled={processRefundMutation.isPending}
                    variant="destructive"
                    className="flex-1"
                  >
                    Deny Refund
                  </Button>
                  <Button
                    onClick={() => processRefundMutation.mutate({ refundId: selectedRefund.id, approved: true })}
                    disabled={processRefundMutation.isPending}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                  >
                    Approve Refund
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}