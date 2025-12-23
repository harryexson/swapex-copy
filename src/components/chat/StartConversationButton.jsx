import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MessageSquare } from "lucide-react";
import ChatRoom from "./ChatRoom";

export default function StartConversationButton({ 
  currentUserEmail, 
  otherUserEmail, 
  vehicleId = null,
  offerId = null,
  offerType = 'swap',
  buttonText = "Message",
  buttonVariant = "outline",
  buttonSize = "default",
  className = ""
}) {
  const [showChat, setShowChat] = useState(false);
  
  // Generate conversation ID based on context
  const getConversationId = () => {
    if (offerId) {
      return `${offerType}-${offerId}`;
    }
    if (vehicleId) {
      // Create a consistent conversation ID for vehicle-based chats
      const sortedEmails = [currentUserEmail, otherUserEmail].sort();
      return `vehicle-${vehicleId}-${sortedEmails.join('-')}`;
    }
    // Direct message between users
    const sortedEmails = [currentUserEmail, otherUserEmail].sort();
    return `dm-${sortedEmails.join('-')}`;
  };

  if (!currentUserEmail || !otherUserEmail || currentUserEmail === otherUserEmail) {
    return null;
  }

  return (
    <>
      <Button
        variant={buttonVariant}
        size={buttonSize}
        onClick={() => setShowChat(true)}
        className={className}
      >
        <MessageSquare className="w-4 h-4 mr-2" />
        {buttonText}
      </Button>

      <Dialog open={showChat} onOpenChange={setShowChat}>
        <DialogContent className="max-w-2xl h-[600px] flex flex-col p-0">
          <DialogHeader className="p-4 border-b">
            <DialogTitle className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                {otherUserEmail?.[0]?.toUpperCase()}
              </div>
              <span>{otherUserEmail}</span>
            </DialogTitle>
          </DialogHeader>
          <div className="flex-1 overflow-hidden">
            <ChatRoom
              conversationId={getConversationId()}
              currentUserEmail={currentUserEmail}
              otherUserEmail={otherUserEmail}
              vehicleContext={{ vehicleId, offerId }}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}