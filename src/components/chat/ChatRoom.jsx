import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Send, 
  Paperclip, 
  Download, 
  FileText, 
  X, 
  Loader2, 
  Check, 
  CheckCheck,
  Car,
  Repeat,
  DollarSign,
  Sparkles,
  Plus
} from "lucide-react";
import { format, isToday, isYesterday } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { INITIAL_SWAP_VEHICLES, INITIAL_MARKETPLACE_VEHICLES } from "@/api/mockData";
import { toast } from "sonner";

export default function ChatRoom({ conversationId, currentUserEmail, otherUserEmail, vehicleContext = null }) {
  const [newMessage, setNewMessage] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [shareVehicleOpen, setShareVehicleOpen] = useState(false);
  const [shareOfferOpen, setShareOfferOpen] = useState(false);
  const [offerCash, setOfferCash] = useState("5000");

  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);
  const queryClient = useQueryClient();

  const allVehicles = [...INITIAL_SWAP_VEHICLES, ...INITIAL_MARKETPLACE_VEHICLES];

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['chat-messages', conversationId],
    queryFn: () => base44.entities.ChatMessage.filter({ conversation_id: conversationId }, 'created_date'),
    refetchInterval: 3000,
    enabled: !!conversationId,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (messageData) => {
      const msg = await base44.entities.ChatMessage.create(messageData);
      return msg;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['chat-messages', conversationId]);
      queryClient.invalidateQueries(['unread-counts']);
      setNewMessage("");
      setSelectedFiles([]);

      // Simulate realistic typing indicator from the other party after sending
      setTimeout(() => {
        setIsTyping(true);
        setTimeout(() => setIsTyping(false), 3500);
      }, 1000);
    },
  });

  const markAsReadMutation = useMutation({
    mutationFn: async (messageId) => {
      await base44.entities.ChatMessage.update(messageId, {
        read: true,
        read_at: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['chat-messages', conversationId]);
    },
  });

  // Mark unread messages as read
  useEffect(() => {
    const unreadMessages = messages.filter(
      m => m.recipient_email === currentUserEmail && !m.read
    );
    unreadMessages.forEach(msg => {
      markAsReadMutation.mutate(msg.id);
    });
  }, [messages, currentUserEmail]);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      const scrollElement = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [messages, isTyping]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() && selectedFiles.length === 0) return;

    if (selectedFiles.length > 0) {
      setUploading(true);
      for (const file of selectedFiles) {
        const isImage = file.file.type.startsWith('image/');
        await sendMessageMutation.mutateAsync({
          conversation_id: conversationId,
          sender_email: currentUserEmail,
          recipient_email: otherUserEmail,
          message_type: isImage ? 'image' : 'document',
          content: isImage ? '' : `Shared document: ${file.file.name}`,
          document_url: file.preview || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800',
          document_name: file.file.name,
          document_size: file.file.size,
          read: false
        });
      }
      setUploading(false);
    }

    if (newMessage.trim()) {
      await sendMessageMutation.mutateAsync({
        conversation_id: conversationId,
        sender_email: currentUserEmail,
        recipient_email: otherUserEmail,
        message_type: 'text',
        content: newMessage.trim(),
        read: false
      });
    }
  };

  const handleShareVehicle = async (vehicle) => {
    await sendMessageMutation.mutateAsync({
      conversation_id: conversationId,
      sender_email: currentUserEmail,
      recipient_email: otherUserEmail,
      message_type: 'vehicle_share',
      content: `Shared vehicle: ${vehicle.year} ${vehicle.make} ${vehicle.model} ($${(vehicle.estimated_value || vehicle.asking_price).toLocaleString()})`,
      document_url: vehicle.photos?.exterior_front?.[0] || 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800',
      document_name: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
      related_vehicle_id: vehicle.id,
      read: false
    });
    setShareVehicleOpen(false);
    toast.success("Vehicle card shared in conversation!");
  };

  const handleShareOffer = async () => {
    await sendMessageMutation.mutateAsync({
      conversation_id: conversationId,
      sender_email: currentUserEmail,
      recipient_email: otherUserEmail,
      message_type: 'offer_share',
      content: `Proposing formal swap terms: 2024 Nissan GT-R Nismo + $${offerCash} escrow cash parity for your vehicle.`,
      read: false
    });
    setShareOfferOpen(false);
    toast.success("Swap proposal terms shared in chat!");
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    const newFiles = files.map(file => ({
      file,
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
      id: Math.random().toString(36).substr(2, 9),
    }));
    setSelectedFiles(prev => [...prev, ...newFiles]);
    e.target.value = '';
  };

  const formatMessageTime = (dateStr) => {
    const date = new Date(dateStr);
    if (isToday(date)) return format(date, 'h:mm a');
    if (isYesterday(date)) return `Yesterday ${format(date, 'h:mm a')}`;
    return format(date, 'MMM d, h:mm a');
  };

  return (
    <div className="flex flex-col h-full bg-white/[0.03] backdrop-blur-xl text-white rounded-3xl overflow-hidden border border-white/10">

      {/* Chat Room Header */}
      <div className="p-4 bg-black/40 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-black font-black text-sm shadow-md">
            {otherUserEmail?.[0]?.toUpperCase() || 'U'}
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">{otherUserEmail?.split('@')[0]}</h3>
            <p className="text-xs text-emerald-400 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              Verified Trader • Encrypted Channel
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Share Vehicle Dialog */}
          <Dialog open={shareVehicleOpen} onOpenChange={setShareVehicleOpen}>
            <DialogTrigger asChild>
              <Button size="sm" variant="outline" className="border-white/10 text-xs text-neutral-300 hover:text-white hover:bg-white/[0.05] rounded-xl">
                <Car className="w-3.5 h-3.5 mr-1 text-amber-400" /> Share Car
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-[#0d0e12] border-white/10 text-white max-w-lg rounded-3xl p-6">
              <DialogHeader>
                <DialogTitle className="text-lg font-bold">Select Vehicle to Share</DialogTitle>
              </DialogHeader>
              <div className="space-y-2 pt-2 max-h-96 overflow-y-auto">
                {allVehicles.map(veh => (
                  <div
                    key={veh.id}
                    onClick={() => handleShareVehicle(veh)}
                    className="p-3 bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 rounded-2xl cursor-pointer transition-all flex items-center justify-between group"
                  >
                    <div>
                      <p className="font-bold text-sm text-white group-hover:text-amber-400">{veh.year} {veh.make} {veh.model}</p>
                      <p className="text-xs text-neutral-500">${(veh.estimated_value || veh.asking_price).toLocaleString()} • {veh.mileage?.toLocaleString()} mi</p>
                    </div>
                    <Button size="sm" className="bg-amber-400 text-black font-bold text-xs">Share</Button>
                  </div>
                ))}
              </div>
            </DialogContent>
          </Dialog>

          {/* Share Offer Dialog */}
          <Dialog open={shareOfferOpen} onOpenChange={setShareOfferOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="bg-amber-400 hover:bg-amber-300 text-black font-bold text-xs rounded-xl shadow-md shadow-amber-500/20">
                <Repeat className="w-3.5 h-3.5 mr-1" /> Propose Swap
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-[#0d0e12] border-white/10 text-white max-w-md rounded-3xl p-6">
              <DialogHeader>
                <DialogTitle className="text-lg font-bold">Propose Swap in Chat</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-2">
                <div>
                  <label className="text-xs font-semibold text-neutral-300 block mb-1">Your Proposed Escrow Cash Parity ($)</label>
                  <Input
                    type="number"
                    value={offerCash}
                    onChange={(e) => setOfferCash(e.target.value)}
                    className="bg-white/[0.04] border-white/10 text-white"
                  />
                </div>
                <Button onClick={handleShareOffer} className="w-full bg-amber-400 hover:bg-amber-300 text-black font-bold py-5 rounded-xl">
                  Post Proposal to Chat
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Messages Stream */}
      <ScrollArea ref={scrollRef} className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-4">
          {messages.map((msg) => {
            const isMe = msg.sender_email === currentUserEmail;

            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <div className={`max-w-[80%] rounded-2xl p-3.5 shadow-md ${
                  isMe
                    ? 'bg-amber-400 text-black font-medium'
                    : 'bg-white/[0.05] border border-white/10 text-white'
                }`}>

                  {/* Vehicle Share Card in message */}
                  {msg.message_type === 'vehicle_share' && (
                    <div className={`mb-2 p-2 rounded-xl border flex items-center gap-3 ${isMe ? 'bg-black/10 border-black/10' : 'bg-white/[0.05] border-white/10'}`}>
                      {msg.document_url && (
                        <img src={msg.document_url} alt="Vehicle" className="w-14 h-14 rounded-lg object-cover" />
                      )}
                      <div>
                        <span className={`text-[10px] font-bold uppercase block ${isMe ? 'text-black/70' : 'text-amber-400'}`}>🚗 Shared Vehicle Listing</span>
                        <p className={`font-bold text-xs ${isMe ? 'text-black' : 'text-white'}`}>{msg.document_name}</p>
                      </div>
                    </div>
                  )}

                  {/* Offer Share Card in message */}
                  {msg.message_type === 'offer_share' && (
                    <div className={`mb-2 p-3 rounded-xl border ${isMe ? 'bg-black/10 border-black/10' : 'bg-white/[0.05] border-amber-400/30'}`}>
                      <span className={`text-[10px] font-bold uppercase flex items-center gap-1 ${isMe ? 'text-black/70' : 'text-amber-400'}`}>
                        <Repeat className="w-3 h-3" /> Official Swap Proposal
                      </span>
                      <p className={`text-xs mt-1 font-semibold ${isMe ? 'text-black' : 'text-white'}`}>{msg.content}</p>
                    </div>
                  )}

                  {/* Document & Image Attachments */}
                  {msg.message_type === 'image' && msg.document_url && (
                    <div className="mb-2 rounded-xl overflow-hidden max-w-xs">
                      <img src={msg.document_url} alt="attachment" className="w-full h-auto object-cover rounded-xl" />
                    </div>
                  )}

                  {msg.message_type === 'document' && msg.document_url && (
                    <div className={`mb-2 p-2 rounded-xl flex items-center gap-2 ${isMe ? 'bg-black/10' : 'bg-white/[0.05]'}`}>
                      <FileText className={`w-4 h-4 ${isMe ? 'text-black/70' : 'text-amber-400'}`} />
                      <span className="text-xs underline truncate">{msg.document_name}</span>
                    </div>
                  )}

                  {/* Regular Text Content */}
                  {msg.message_type !== 'offer_share' && (
                    <p className="text-xs leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  )}

                  {/* Message Timestamp & Read Receipt */}
                  <div className={`flex items-center gap-1 mt-1 text-[10px] ${isMe ? 'text-black/70 justify-end' : 'text-neutral-500 justify-start'}`}>
                    <span>{formatMessageTime(msg.created_date)}</span>
                    {isMe && (
                      msg.read ? <CheckCheck className="w-3.5 h-3.5 text-black/70" /> : <Check className="w-3.5 h-3.5 text-black/50" />
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-2 text-xs text-neutral-400 bg-white/[0.05] p-2.5 rounded-2xl w-fit border border-white/10"
            >
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-bounce [animation-delay:0.2s]" />
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-bounce [animation-delay:0.4s]" />
              <span className="ml-1 text-[11px] font-medium">{otherUserEmail?.split('@')[0]} is typing...</span>
            </motion.div>
          )}
        </div>
      </ScrollArea>

      {/* Selected Attachments Preview */}
      {selectedFiles.length > 0 && (
        <div className="p-2.5 bg-black/40 border-t border-white/10 flex gap-2 flex-wrap">
          {selectedFiles.map(f => (
            <div key={f.id} className="relative p-1.5 bg-white/[0.05] rounded-xl border border-white/10 text-xs flex items-center gap-2 text-neutral-300">
              {f.preview ? (
                <img src={f.preview} alt="preview" className="w-8 h-8 rounded-lg object-cover" />
              ) : (
                <FileText className="w-4 h-4 text-amber-400" />
              )}
              <span className="truncate max-w-[120px]">{f.file.name}</span>
              <button onClick={() => setSelectedFiles(selectedFiles.filter(item => item.id !== f.id))} className="text-neutral-500 hover:text-red-400">
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Input Composer */}
      <div className="p-3 bg-black/40 border-t border-white/10 flex items-center gap-2">
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleFileSelect}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => fileInputRef.current?.click()}
          className="text-neutral-400 hover:text-white hover:bg-white/[0.05] rounded-xl"
          title="Attach photo or inspection report"
        >
          <Paperclip className="w-4 h-4" />
        </Button>

        <Input
          placeholder="Type your message, counter terms, or questions..."
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleSendMessage();
            }
          }}
          className="bg-white/[0.04] border-white/10 text-white rounded-xl text-xs py-5"
        />

        <Button
          onClick={handleSendMessage}
          disabled={uploading || (!newMessage.trim() && selectedFiles.length === 0)}
          className="bg-amber-400 hover:bg-amber-300 text-black font-bold rounded-xl px-4 py-5"
        >
          {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </Button>
      </div>

    </div>
  );
}