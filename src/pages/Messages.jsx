import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageSquare, Search, Car, ArrowLeftRight, ShoppingCart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import ChatRoom from "../components/chat/ChatRoom";
import { format, isToday, isYesterday } from "date-fns";

export default function MessagesPage() {
  const [user, setUser] = useState(null);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);

  // Get all conversations from ChatMessages
  const { data: conversations = [] } = useQuery({
    queryKey: ['conversations', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];
      
      // Get all messages where user is sender or recipient
      const sentMessages = await base44.entities.ChatMessage.filter({ 
        sender_email: user.email 
      }, '-created_date');
      const receivedMessages = await base44.entities.ChatMessage.filter({ 
        recipient_email: user.email 
      }, '-created_date');
      
      // Combine and group by conversation_id
      const allMessages = [...sentMessages, ...receivedMessages];
      const conversationMap = new Map();
      
      allMessages.forEach(msg => {
        if (!conversationMap.has(msg.conversation_id)) {
          const otherEmail = msg.sender_email === user.email ? msg.recipient_email : msg.sender_email;
          const type = msg.conversation_id.startsWith('swap-') ? 'swap' 
            : msg.conversation_id.startsWith('sale-') ? 'sale'
            : msg.conversation_id.startsWith('vehicle-') ? 'vehicle'
            : 'direct';
          
          conversationMap.set(msg.conversation_id, {
            id: msg.conversation_id,
            type,
            otherUserEmail: otherEmail,
            lastMessage: msg,
            lastMessageTime: new Date(msg.created_date),
            relatedVehicleId: msg.related_vehicle_id,
            relatedOfferId: msg.related_offer_id,
          });
        } else {
          const existing = conversationMap.get(msg.conversation_id);
          const msgTime = new Date(msg.created_date);
          if (msgTime > existing.lastMessageTime) {
            existing.lastMessage = msg;
            existing.lastMessageTime = msgTime;
          }
        }
      });
      
      // Also add accepted offers that don't have messages yet
      const sentSwapOffers = await base44.entities.Offer.filter({ 
        offered_by: user.email, 
        status: 'accepted' 
      });
      const receivedSwapOffers = await base44.entities.Offer.filter({ 
        offered_to: user.email, 
        status: 'accepted' 
      });
      const sentSaleOffers = await base44.entities.SaleOffer.filter({ 
        offered_by: user.email, 
        status: 'accepted' 
      });
      const receivedSaleOffers = await base44.entities.SaleOffer.filter({ 
        seller_email: user.email, 
        status: 'accepted' 
      });
      
      // Add swap offers as conversations if not already present
      [...sentSwapOffers, ...receivedSwapOffers].forEach(offer => {
        const convId = `swap-${offer.id}`;
        if (!conversationMap.has(convId)) {
          const otherEmail = offer.offered_by === user.email ? offer.offered_to : offer.offered_by;
          conversationMap.set(convId, {
            id: convId,
            type: 'swap',
            otherUserEmail: otherEmail,
            lastMessage: null,
            lastMessageTime: new Date(offer.created_date),
            relatedOfferId: offer.id,
          });
        }
      });
      
      // Add sale offers as conversations if not already present
      [...sentSaleOffers, ...receivedSaleOffers].forEach(offer => {
        const convId = `sale-${offer.id}`;
        if (!conversationMap.has(convId)) {
          const otherEmail = offer.offered_by === user.email ? offer.seller_email : offer.offered_by;
          conversationMap.set(convId, {
            id: convId,
            type: 'sale',
            otherUserEmail: otherEmail,
            lastMessage: null,
            lastMessageTime: new Date(offer.created_date),
            relatedOfferId: offer.id,
          });
        }
      });
      
      return Array.from(conversationMap.values()).sort((a, b) => 
        b.lastMessageTime - a.lastMessageTime
      );
    },
    enabled: !!user?.email,
    refetchInterval: 3000,
  });

  // Get unread count for each conversation
  const { data: unreadCounts = {} } = useQuery({
    queryKey: ['unread-counts', user?.email],
    queryFn: async () => {
      if (!user?.email) return {};
      
      const allMessages = await base44.entities.ChatMessage.filter({
        recipient_email: user.email,
        read: false,
      });
      
      const counts = {};
      allMessages.forEach(msg => {
        counts[msg.conversation_id] = (counts[msg.conversation_id] || 0) + 1;
      });
      
      return counts;
    },
    enabled: !!user?.email,
    refetchInterval: 5000,
  });

  const getTypeIcon = (type) => {
    switch (type) {
      case 'swap': return <ArrowLeftRight className="w-3 h-3" />;
      case 'sale': return <ShoppingCart className="w-3 h-3" />;
      case 'vehicle': return <Car className="w-3 h-3" />;
      default: return <MessageSquare className="w-3 h-3" />;
    }
  };

  const getTypeLabel = (type) => {
    switch (type) {
      case 'swap': return 'Swap';
      case 'sale': return 'Sale';
      case 'vehicle': return 'Inquiry';
      default: return 'Direct';
    }
  };

  const formatLastMessageTime = (date) => {
    if (!date) return '';
    const d = new Date(date);
    if (isToday(d)) return format(d, 'h:mm a');
    if (isYesterday(d)) return 'Yesterday';
    return format(d, 'MMM d');
  };

  const getLastMessagePreview = (conversation) => {
    if (!conversation.lastMessage) return 'No messages yet';
    const msg = conversation.lastMessage;
    if (msg.message_type === 'image') return '📷 Image';
    if (msg.message_type === 'document') return `📎 ${msg.document_name}`;
    return msg.content?.substring(0, 40) + (msg.content?.length > 40 ? '...' : '');
  };

  const filteredConversations = conversations.filter(conv => 
    conv.otherUserEmail?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#08090c] p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Messages</h1>
          <p className="text-neutral-300 text-lg">Real-time chat with your swap and sale partners</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 h-[calc(100vh-200px)] min-h-[600px]">
          {/* Conversations List */}
          <Card className="border-none shadow-lg flex flex-col">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between">
                <span>Conversations</span>
                <Badge>{conversations.length}</Badge>
              </CardTitle>
              <div className="relative mt-3">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
                <Input
                  placeholder="Search conversations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
            </CardHeader>
            <CardContent className="p-0 flex-1 overflow-hidden">
              <ScrollArea className="h-full">
                {filteredConversations.length === 0 ? (
                  <div className="p-8 text-center text-neutral-500">
                    <MessageSquare className="w-12 h-12 mx-auto mb-3 text-neutral-400" />
                    <p>No conversations found</p>
                    <p className="text-sm mt-1">Start chatting from a vehicle listing or offer</p>
                  </div>
                ) : (
                  <div>
                    {filteredConversations.map((conversation) => {
                      const unreadCount = unreadCounts[conversation.id] || 0;
                      const isSelected = selectedConversation?.id === conversation.id;
                      
                      return (
                        <button
                          key={conversation.id}
                          onClick={() => setSelectedConversation(conversation)}
                          className={`w-full text-left p-4 hover:bg-white/[0.05] transition-colors border-b border-white/10 ${
                            isSelected ? 'bg-amber-400/10 border-l-4 border-l-amber-400' : ''
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center flex-shrink-0 text-white font-bold">
                              {conversation.otherUserEmail?.[0]?.toUpperCase() || 'U'}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between mb-1">
                                <p className={`font-medium text-white truncate ${unreadCount > 0 ? 'font-bold' : ''}`}>
                                  {conversation.otherUserEmail}
                                </p>
                                <span className="text-xs text-neutral-500 flex-shrink-0">
                                  {formatLastMessageTime(conversation.lastMessageTime)}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <p className={`text-sm truncate ${unreadCount > 0 ? 'text-white font-medium' : 'text-neutral-500'}`}>
                                  {getLastMessagePreview(conversation)}
                                </p>
                                <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                                  <Badge variant="outline" className="text-xs flex items-center gap-1">
                                    {getTypeIcon(conversation.type)}
                                    {getTypeLabel(conversation.type)}
                                  </Badge>
                                  {unreadCount > 0 && (
                                    <Badge className="bg-amber-400 text-black text-xs min-w-[20px] h-5 flex items-center justify-center">
                                      {unreadCount}
                                    </Badge>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Chat Room */}
          <Card className="md:col-span-2 border-none shadow-lg flex flex-col">
            {!selectedConversation ? (
              <CardContent className="p-16 text-center flex items-center justify-center h-full">
                <div>
                  <MessageSquare className="w-16 h-16 text-neutral-400 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white mb-2">Select a Conversation</h3>
                  <p className="text-neutral-300">Choose a conversation from the list to start messaging</p>
                </div>
              </CardContent>
            ) : (
              <>
                <CardHeader className="border-b flex-shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center text-white font-bold">
                      {selectedConversation.otherUserEmail?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-lg">
                        {selectedConversation.otherUserEmail}
                      </CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="outline" className="text-xs flex items-center gap-1">
                          {getTypeIcon(selectedConversation.type)}
                          {getTypeLabel(selectedConversation.type)} Conversation
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <div className="flex-1 overflow-hidden">
                  <ChatRoom
                    conversationId={selectedConversation.id}
                    currentUserEmail={user?.email}
                    otherUserEmail={selectedConversation.otherUserEmail}
                    vehicleContext={{
                      vehicleId: selectedConversation.relatedVehicleId,
                      offerId: selectedConversation.relatedOfferId
                    }}
                  />
                </div>
              </>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}