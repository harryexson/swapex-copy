import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Send, Paperclip, Download, FileText, X, Loader2, Check, CheckCheck } from "lucide-react";
import { format, isToday, isYesterday } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";

export default function ChatRoom({ conversationId, currentUserEmail, otherUserEmail, vehicleContext = null }) {
  const [newMessage, setNewMessage] = useState("");
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState(null);
  const scrollRef = useRef(null);
  const fileInputRef = useRef(null);
  const queryClient = useQueryClient();

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['chat-messages', conversationId],
    queryFn: () => base44.entities.ChatMessage.filter({ conversation_id: conversationId }, 'created_date'),
    refetchInterval: 2000, // Poll every 2 seconds for real-time feel
    enabled: !!conversationId,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (messageData) => {
      const msg = await base44.entities.ChatMessage.create(messageData);
      
      // Send notification to recipient
      try {
        await base44.functions.invoke('sendNotification', {
          user_email: messageData.recipient_email,
          type: 'new_message',
          title: 'New Message',
          message: messageData.message_type === 'document' 
            ? `📎 Sent a file: ${messageData.document_name}`
            : messageData.message_type === 'image'
            ? '📷 Sent an image'
            : (messageData.content || '').substring(0, 80) + ((messageData.content || '').length > 80 ? '...' : ''),
          link: '/Messages',
          related_entity_type: 'ChatMessage',
          related_entity_id: conversationId
        });
      } catch (e) {
        console.log('Notification failed:', e);
      }
      return msg;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['chat-messages', conversationId]);
      queryClient.invalidateQueries(['unread-counts']);
      setNewMessage("");
      setSelectedFiles([]);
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
      queryClient.invalidateQueries(['unread-counts']);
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

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollRef.current) {
      const scrollElement = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() && selectedFiles.length === 0) return;

    // Upload files first if any
    if (selectedFiles.length > 0) {
      setUploading(true);
      for (const file of selectedFiles) {
        const result = await base44.integrations.Core.UploadFile({ file: file.file });
        const isImage = file.file.type.startsWith('image/');
        
        await sendMessageMutation.mutateAsync({
          conversation_id: conversationId,
          sender_email: currentUserEmail,
          recipient_email: otherUserEmail,
          message_type: isImage ? 'image' : 'document',
          content: isImage ? '' : `Shared: ${file.file.name}`,
          document_url: result.file_url,
          document_name: file.file.name,
          document_size: file.file.size,
          related_vehicle_id: vehicleContext?.vehicleId,
          related_offer_id: vehicleContext?.offerId,
        });
      }
      setUploading(false);
    }

    // Send text message if any
    if (newMessage.trim()) {
      await sendMessageMutation.mutateAsync({
        conversation_id: conversationId,
        sender_email: currentUserEmail,
        recipient_email: otherUserEmail,
        message_type: 'text',
        content: newMessage.trim(),
        related_vehicle_id: vehicleContext?.vehicleId,
        related_offer_id: vehicleContext?.offerId,
      });
    }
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

  const removeFile = (id) => {
    setSelectedFiles(prev => {
      const file = prev.find(f => f.id === id);
      if (file?.preview) URL.revokeObjectURL(file.preview);
      return prev.filter(f => f.id !== id);
    });
  };

  const formatFileSize = (bytes) => {
    if (!bytes) return '';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };

  const formatMessageDate = (date) => {
    const d = new Date(date);
    if (isToday(d)) return format(d, 'h:mm a');
    if (isYesterday(d)) return 'Yesterday ' + format(d, 'h:mm a');
    return format(d, 'MMM d, h:mm a');
  };

  const getDateSeparator = (currentMsg, prevMsg) => {
    if (!prevMsg) return format(new Date(currentMsg.created_date), 'MMMM d, yyyy');
    const currentDate = new Date(currentMsg.created_date).toDateString();
    const prevDate = new Date(prevMsg.created_date).toDateString();
    if (currentDate !== prevDate) {
      return format(new Date(currentMsg.created_date), 'MMMM d, yyyy');
    }
    return null;
  };

  const isImageFile = (filename) => {
    const ext = filename?.split('.').pop()?.toLowerCase();
    return ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages Area */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500">
            <p className="text-center">No messages yet.</p>
            <p className="text-sm">Start the conversation!</p>
          </div>
        ) : (
          <AnimatePresence>
            <div className="space-y-3">
              {messages.map((message, idx) => {
                const isSent = message.sender_email === currentUserEmail;
                const dateSeparator = getDateSeparator(message, messages[idx - 1]);
                
                return (
                  <React.Fragment key={message.id}>
                    {dateSeparator && (
                      <div className="flex items-center justify-center my-4">
                        <span className="text-xs text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                          {dateSeparator}
                        </span>
                      </div>
                    )}
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[75%] ${isSent ? 'items-end' : 'items-start'} flex flex-col`}>
                        {message.message_type === 'text' && (
                          <div
                            className={`rounded-2xl px-4 py-2.5 ${
                              isSent
                                ? 'bg-amber-500 text-white rounded-br-sm'
                                : 'bg-slate-100 text-slate-900 rounded-bl-sm'
                            }`}
                          >
                            <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                          </div>
                        )}
                        
                        {message.message_type === 'image' && (
                          <div
                            className={`rounded-2xl overflow-hidden cursor-pointer ${
                              isSent ? 'rounded-br-sm' : 'rounded-bl-sm'
                            }`}
                            onClick={() => setPreviewImage(message.document_url)}
                          >
                            <img
                              src={message.document_url}
                              alt="Shared image"
                              className="max-w-full max-h-64 object-cover"
                            />
                          </div>
                        )}
                        
                        {message.message_type === 'document' && (
                          <div
                            className={`rounded-2xl p-3 border ${
                              isSent
                                ? 'bg-amber-50 border-amber-200 rounded-br-sm'
                                : 'bg-slate-50 border-slate-200 rounded-bl-sm'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                                isSent ? 'bg-amber-100 text-amber-600' : 'bg-slate-200 text-slate-600'
                              }`}>
                                <FileText className="w-5 h-5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-slate-900 truncate">
                                  {message.document_name}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {formatFileSize(message.document_size)}
                                </p>
                              </div>
                              <a
                                href={message.document_url}
                                download
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 rounded-lg hover:bg-slate-200 transition-colors"
                              >
                                <Download className="w-4 h-4 text-slate-600" />
                              </a>
                            </div>
                          </div>
                        )}
                        
                        <div className={`flex items-center gap-1 mt-1 ${isSent ? 'flex-row-reverse' : ''}`}>
                          <p className="text-xs text-slate-400">
                            {formatMessageDate(message.created_date)}
                          </p>
                          {isSent && (
                            <span className="text-slate-400">
                              {message.read ? (
                                <CheckCheck className="w-3.5 h-3.5 text-blue-500" />
                              ) : (
                                <Check className="w-3.5 h-3.5" />
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  </React.Fragment>
                );
              })}
            </div>
          </AnimatePresence>
        )}
      </ScrollArea>

      {/* File Preview */}
      {selectedFiles.length > 0 && (
        <div className="px-4 py-2 border-t border-slate-100 bg-slate-50">
          <div className="flex gap-2 flex-wrap">
            {selectedFiles.map((file) => (
              <div key={file.id} className="relative group">
                {file.preview ? (
                  <img
                    src={file.preview}
                    alt={file.file.name}
                    className="w-16 h-16 object-cover rounded-lg"
                  />
                ) : (
                  <div className="w-16 h-16 bg-slate-200 rounded-lg flex items-center justify-center">
                    <FileText className="w-6 h-6 text-slate-500" />
                  </div>
                )}
                <button
                  onClick={() => removeFile(file.id)}
                  className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="p-4 border-t border-slate-200 bg-white">
        <div className="flex gap-2 items-end">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            className="hidden"
            multiple
            accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt"
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => fileInputRef.current?.click()}
            className="flex-shrink-0 text-slate-500 hover:text-slate-700"
          >
            <Paperclip className="w-5 h-5" />
          </Button>
          
          <Input
            placeholder="Type a message..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            className="flex-1"
            disabled={uploading || sendMessageMutation.isPending}
          />
          
          <Button
            onClick={handleSendMessage}
            disabled={(!newMessage.trim() && selectedFiles.length === 0) || uploading || sendMessageMutation.isPending}
            className="bg-amber-500 hover:bg-amber-600 flex-shrink-0"
          >
            {uploading || sendMessageMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Image Preview Modal */}
      {previewImage && (
        <div 
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setPreviewImage(null)}
        >
          <button
            className="absolute top-4 right-4 text-white p-2 hover:bg-white/20 rounded-full"
            onClick={() => setPreviewImage(null)}
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={previewImage}
            alt="Preview"
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}