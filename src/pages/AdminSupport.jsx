import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MessageSquare, Clock, CheckCircle } from "lucide-react";
import { createPageUrl } from "@/utils";

export default function AdminSupport() {
  const [user, setUser] = useState(null);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [response, setResponse] = useState("");
  const [newStatus, setNewStatus] = useState("in_progress");
  const queryClient = useQueryClient();

  React.useEffect(() => {
    base44.auth.me().then(u => {
      setUser(u);
      if (u && u.role !== 'admin') {
        window.location.href = createPageUrl("Dashboard");
      }
    }).catch(() => setUser(null));
  }, []);

  const { data: tickets = [] } = useQuery({
    queryKey: ['admin-tickets'],
    queryFn: () => base44.asServiceRole.entities.SupportTicket.list('-created_date'),
    enabled: !!user && user.role === 'admin',
  });

  const respondToTicketMutation = useMutation({
    mutationFn: async ({ ticketId, response, status }) => {
      const ticket = tickets.find(t => t.id === ticketId);
      const responses = ticket.responses || [];
      
      responses.push({
        responder_email: user.email,
        response: response,
        timestamp: new Date().toISOString(),
        is_admin: true,
      });

      await base44.asServiceRole.entities.SupportTicket.update(ticketId, {
        responses,
        status,
        assigned_to: user.email,
      });

      await base44.asServiceRole.integrations.Core.SendEmail({
        to: ticket.user_email,
        subject: `Support Ticket #${ticket.ticket_number} - Update`,
        body: `Your support ticket has been updated.

Ticket: ${ticket.subject}
Status: ${status}

Admin Response:
${response}`,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-tickets']);
      setSelectedTicket(null);
      setResponse("");
    },
  });

  const handleRespond = async () => {
    if (!response.trim()) {
      alert('Please enter a response');
      return;
    }

    await respondToTicketMutation.mutateAsync({
      ticketId: selectedTicket.id,
      response,
      status: newStatus,
    });
  };

  if (!user || user.role !== 'admin') {
    return <div className="p-8">Access denied</div>;
  }

  return (
    <div className="min-h-screen bg-[#08090c] p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Support Tickets</h1>
          <p className="text-neutral-400 text-lg">Manage customer support requests</p>
        </div>

        <div className="space-y-4">
          {tickets.length === 0 ? (
            <Card className="border-none shadow-lg">
              <CardContent className="p-16 text-center">
                <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-white mb-2">No Open Tickets</h3>
                <p className="text-neutral-400">All support requests have been handled</p>
              </CardContent>
            </Card>
          ) : (
            tickets.map((ticket) => (
              <Card key={ticket.id} className="border-none shadow-lg">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg font-bold text-white">{ticket.subject}</h3>
                        <Badge className={
                          ticket.status === 'open' ? 'bg-red-100 text-red-800' :
                          ticket.status === 'in_progress' ? 'bg-blue-100 text-blue-800' :
                          ticket.status === 'resolved' ? 'bg-emerald-100 text-emerald-800' :
                          'bg-white/[0.05] text-neutral-200'
                        }>
                          {ticket.status}
                        </Badge>
                        <Badge className={
                          ticket.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                          ticket.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                          'bg-white/[0.05] text-neutral-200'
                        }>
                          {ticket.priority}
                        </Badge>
                      </div>
                      <p className="text-neutral-400 mb-2">{ticket.user_email}</p>
                      <p className="text-neutral-300">{ticket.description}</p>
                      <p className="text-sm text-neutral-500 mt-2">
                        <Clock className="w-3 h-3 inline mr-1" />
                        {new Date(ticket.created_date).toLocaleString()}
                      </p>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedTicket(ticket)}
                    >
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Respond
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {selectedTicket && (
          <Dialog open={!!selectedTicket} onOpenChange={() => setSelectedTicket(null)}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Respond to Ticket #{selectedTicket.ticket_number}</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="bg-[#08090c] rounded-lg p-4">
                  <p className="font-medium text-white mb-2">{selectedTicket.subject}</p>
                  <p className="text-neutral-300">{selectedTicket.description}</p>
                </div>

                {selectedTicket.responses && selectedTicket.responses.length > 0 && (
                  <div className="space-y-2">
                    <p className="font-medium text-white">Conversation History:</p>
                    {selectedTicket.responses.map((resp, i) => (
                      <div key={i} className={`p-3 rounded-lg ${resp.is_admin ? 'bg-blue-50' : 'bg-[#08090c]'}`}>
                        <p className="text-sm font-medium text-neutral-300">
                          {resp.is_admin ? 'Support Team' : 'Customer'}
                        </p>
                        <p className="text-neutral-300">{resp.response}</p>
                        <p className="text-xs text-neutral-500 mt-1">
                          {new Date(resp.timestamp).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div>
                  <Textarea
                    value={response}
                    onChange={(e) => setResponse(e.target.value)}
                    placeholder="Type your response..."
                    rows={6}
                  />
                </div>

                <div>
                  <Select value={newStatus} onValueChange={setNewStatus}>
                    <SelectTrigger>
                      <SelectValue placeholder="Update Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="waiting_user">Waiting for User</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  onClick={handleRespond}
                  disabled={respondToTicketMutation.isPending}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  {respondToTicketMutation.isPending ? 'Sending...' : 'Send Response'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}