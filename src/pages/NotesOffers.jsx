import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FileText, 
  Repeat, 
  DollarSign, 
  ArrowRightLeft, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  MessageSquare, 
  Lock, 
  Edit3, 
  Trash2, 
  Plus,
  StickyNote,
  ArrowRight
} from "lucide-react";
import { toast } from "sonner";
import { INITIAL_OFFERS, INITIAL_SWAP_VEHICLES, INITIAL_MARKETPLACE_VEHICLES } from "@/api/mockData";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export default function NotesOffersPage() {
  const [offers, setOffers] = useState(() => [
    ...INITIAL_OFFERS,
    {
      id: "off-004",
      type: "swap",
      vehicle_id: "swap-veh-03",
      offered_vehicle_id: "swap-veh-04",
      offered_by: "demo_user@swapex.com",
      offered_to: "michael_escrow@swapex.com",
      cash_difference: 6000,
      cash_direction: "give",
      status: "rejected",
      created_date: "2025-01-28T14:00:00Z",
      notes: "Proposed Model S Plaid for M4 Competition."
    },
    {
      id: "off-005",
      type: "sale",
      vehicle_id: "mkt-veh-02",
      offered_by: "alex_swap@swapex.com",
      seller_email: "demo_user@swapex.com",
      offer_amount: 135000,
      status: "expired",
      created_date: "2025-01-20T10:00:00Z",
      notes: "Offer expired after 48 hour window."
    }
  ]);

  const [privateNotes, setPrivateNotes] = useState(() => [
    {
      id: "note-1",
      vehicle_title: "2025 Porsche 911 Turbo S",
      content: "Alex confirmed maintenance history is clean. Offered $60k difference. Enclosed transport quote is $1,250 from Detroit to Chicago.",
      created_at: "2025-02-04"
    },
    {
      id: "note-2",
      vehicle_title: "2025 Mercedes-AMG G63",
      content: "Seller Sarah is willing to settle on $212,000 cash via escrow if completed before Friday.",
      created_at: "2025-02-05"
    }
  ]);

  const [newNote, setNewNote] = useState({ title: "", content: "" });
  const [showNoteDialog, setShowNoteDialog] = useState(false);

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!newNote.title || !newNote.content) return;
    const note = {
      id: `note-${Date.now()}`,
      vehicle_title: newNote.title,
      content: newNote.content,
      created_at: new Date().toISOString().split("T")[0]
    };
    setPrivateNotes([note, ...privateNotes]);
    setNewNote({ title: "", content: "" });
    setShowNoteDialog(false);
    toast.success("Private note saved to your secure garage vault");
  };

  const handleDeleteNote = (id) => {
    setPrivateNotes(privateNotes.filter(n => n.id !== id));
    toast.success("Note removed");
  };

  const handleStatusChange = (id, newStatus) => {
    setOffers(offers.map(o => o.id === id ? { ...o, status: newStatus } : o));
    toast.success(`Offer marked as ${newStatus}`);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'accepted': return <Badge className="bg-emerald-500 text-white">Accepted</Badge>;
      case 'negotiating': return <Badge className="bg-blue-500 text-white">Negotiation Active</Badge>;
      case 'counter_offered': return <Badge className="bg-[#26C090] text-slate-950 font-bold">Counter Offer</Badge>;
      case 'rejected': return <Badge className="bg-red-500/80 text-white">Rejected</Badge>;
      case 'expired': return <Badge className="bg-[#242424] text-neutral-400">Expired</Badge>;
      default: return <Badge className="bg-[#242424] text-neutral-400">Pending</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-[#161616] text-white p-6 md:p-10">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-[#26C090]/10 text-[#26C090] rounded-xl flex items-center justify-center border border-[#26C090]/20">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold text-white">Notes & Offers Central</h1>
                <p className="text-neutral-400 text-xs mt-0.5">Track all outgoing offers, incoming requests, counter-negotiations, and private deal notes.</p>
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Dialog open={showNoteDialog} onOpenChange={setShowNoteDialog}>
              <DialogTrigger asChild>
                <Button className="bg-[#26C090] hover:bg-[#1FA87C] text-slate-950 font-bold">
                  <Plus className="w-4 h-4 mr-1.5" /> Add Private Note
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-[#070707] border-white/10 text-white">
                <DialogHeader>
                  <DialogTitle>Add Private Deal Note</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleAddNote} className="space-y-4 pt-2">
                  <div>
                    <Label className="text-xs text-neutral-400">Vehicle / Deal Reference</Label>
                    <input
                      required
                      placeholder="e.g. 2024 Porsche 911 GT3 Trade"
                      value={newNote.title}
                      onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                      className="w-full bg-[#161616] border border-white/10 rounded-xl p-3 text-white text-sm mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-neutral-400">Notes & Inspection Checkpoints</Label>
                    <Textarea
                      required
                      rows={4}
                      placeholder="Enter private notes, parity terms, inspection conditions..."
                      value={newNote.content}
                      onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                      className="bg-[#161616] border-white/10 text-white text-sm mt-1"
                    />
                  </div>
                  <Button type="submit" className="w-full bg-[#26C090] hover:bg-[#1FA87C] text-slate-950 font-bold py-5 rounded-xl">
                    Save Note to Vault
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Tabs Hub */}
        <Tabs defaultValue="all_offers" className="space-y-6">
          <TabsList className="bg-[#070707] border border-white/10 p-1 rounded-xl flex-wrap">
            <TabsTrigger value="all_offers" className="data-[state=active]:bg-[#26C090] data-[state=active]:text-slate-950 font-semibold rounded-lg">
              All Offers ({offers.length})
            </TabsTrigger>
            <TabsTrigger value="negotiating" className="data-[state=active]:bg-[#26C090] data-[state=active]:text-slate-950 font-semibold rounded-lg">
              Active Negotiations ({offers.filter(o => o.status === 'negotiating' || o.status === 'counter_offered').length})
            </TabsTrigger>
            <TabsTrigger value="accepted" className="data-[state=active]:bg-[#26C090] data-[state=active]:text-slate-950 font-semibold rounded-lg">
              Accepted ({offers.filter(o => o.status === 'accepted').length})
            </TabsTrigger>
            <TabsTrigger value="closed" className="data-[state=active]:bg-[#26C090] data-[state=active]:text-slate-950 font-semibold rounded-lg">
              Rejected / Expired ({offers.filter(o => o.status === 'rejected' || o.status === 'expired').length})
            </TabsTrigger>
            <TabsTrigger value="notes" className="data-[state=active]:bg-[#26C090] data-[state=active]:text-slate-950 font-semibold rounded-lg">
              Private Notes ({privateNotes.length})
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: ALL OFFERS */}
          <TabsContent value="all_offers" className="space-y-4">
            <div className="grid gap-4">
              {offers.map((offer) => (
                <Card key={offer.id} className="bg-[#070707]/85 backdrop-blur-xl border-white/10 rounded-2xl p-5 hover:border-white/10 transition-all">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-3">
                        <Badge className="bg-[#161616] border border-white/10 text-white font-mono text-xs">
                          {offer.type === 'swap' ? '🔄 Swap Offer' : '💎 Marketplace Offer'}
                        </Badge>
                        {getStatusBadge(offer.status)}
                        <span className="text-xs text-neutral-500">Date: {new Date(offer.created_date).toLocaleDateString()}</span>
                      </div>

                      <p className="text-sm font-semibold text-white">{offer.notes}</p>

                      <div className="flex flex-wrap gap-4 text-xs text-neutral-400">
                        {offer.cash_difference !== undefined && (
                          <span>Cash Difference: <strong className="text-[#26C090] font-mono">${offer.cash_difference.toLocaleString()} ({offer.cash_direction})</strong></span>
                        )}
                        {offer.offer_amount && (
                          <span>Offer Amount: <strong className="text-[#26C090] font-mono">${offer.offer_amount.toLocaleString()}</strong></span>
                        )}
                        {offer.counter_amount && (
                          <span>Counter Amount: <strong className="text-emerald-400 font-mono">${offer.counter_amount.toLocaleString()}</strong></span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {offer.status === 'counter_offered' && (
                        <Button size="sm" onClick={() => handleStatusChange(offer.id, 'accepted')} className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs">
                          Accept Counter
                        </Button>
                      )}
                      {offer.status === 'negotiating' && (
                        <Button size="sm" onClick={() => handleStatusChange(offer.id, 'accepted')} className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs">
                          Accept Terms
                        </Button>
                      )}
                      <Link to="/Messages">
                        <Button size="sm" variant="outline" className="border-white/10 text-neutral-400 hover:text-white text-xs">
                          <MessageSquare className="w-3.5 h-3.5 mr-1" /> Chat
                        </Button>
                      </Link>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* TAB 2: NEGOTIATING */}
          <TabsContent value="negotiating" className="space-y-4">
            {offers.filter(o => o.status === 'negotiating' || o.status === 'counter_offered').map((offer) => (
              <Card key={offer.id} className="bg-[#070707]/85 backdrop-blur-xl border-white/10 rounded-2xl p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      {getStatusBadge(offer.status)}
                      <span className="text-xs text-neutral-400">ID: {offer.id}</span>
                    </div>
                    <p className="text-sm text-white font-medium">{offer.notes}</p>
                  </div>
                  <Link to="/Messages">
                    <Button size="sm" className="bg-[#26C090] hover:bg-[#1FA87C] text-slate-950 font-bold text-xs">
                      Open Negotiation Chat <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </TabsContent>

          {/* TAB 3: ACCEPTED */}
          <TabsContent value="accepted" className="space-y-4">
            {offers.filter(o => o.status === 'accepted').map((offer) => (
              <Card key={offer.id} className="bg-emerald-950/20 border-emerald-800/40 rounded-2xl p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge className="bg-emerald-500 text-white">Deal Agreement Bound</Badge>
                      <span className="text-xs text-emerald-400">Ready for digital contract execution</span>
                    </div>
                    <p className="text-sm text-white font-medium">{offer.notes}</p>
                  </div>
                  <Link to="/Agreements">
                    <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs">
                      Review Legal Agreement <ArrowRight className="w-3.5 h-3.5 ml-1" />
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </TabsContent>

          {/* TAB 4: CLOSED */}
          <TabsContent value="closed" className="space-y-4">
            {offers.filter(o => o.status === 'rejected' || o.status === 'expired').map((offer) => (
              <Card key={offer.id} className="bg-[#070707]/40 border-white/10/60 rounded-2xl p-5">
                <div className="flex items-center justify-between">
                  <div>
                    {getStatusBadge(offer.status)}
                    <p className="text-xs text-neutral-400 mt-2">{offer.notes}</p>
                  </div>
                  <span className="text-xs text-neutral-500">Archived</span>
                </div>
              </Card>
            ))}
          </TabsContent>

          {/* TAB 5: PRIVATE NOTES */}
          <TabsContent value="notes">
            <div className="grid md:grid-cols-2 gap-6">
              {privateNotes.map((note) => (
                <Card key={note.id} className="bg-[#070707]/85 backdrop-blur-xl border-white/10 p-6 rounded-2xl flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <StickyNote className="w-4 h-4 text-[#26C090]" />
                        <h3 className="font-bold text-white text-base">{note.vehicle_title}</h3>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteNote(note.id)} className="text-neutral-500 hover:text-red-400 h-8 w-8">
                        <Trash2 className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                    <p className="text-xs text-neutral-400 leading-relaxed bg-[#161616] p-3.5 rounded-xl border border-white/10">
                      {note.content}
                    </p>
                  </div>
                  <p className="text-[10px] text-neutral-500 mt-4">Saved {note.created_at}</p>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>

      </div>
    </div>
  );
}
