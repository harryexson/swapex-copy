import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/theme/responsive.dart';
import '../../core/models/models.dart';
import '../../core/providers/app_providers.dart';
import '../../core/services/auth_service.dart';
import '../../core/widgets/shared_widgets.dart';

class MessagesScreen extends ConsumerStatefulWidget {
  const MessagesScreen({super.key});

  @override
  ConsumerState<MessagesScreen> createState() => _MessagesScreenState();
}

class _MessagesScreenState extends ConsumerState<MessagesScreen> {
  String? _selectedConversationId;
  String? _selectedRecipientEmail;
  final _messageController = TextEditingController();

  @override
  void dispose() {
    _messageController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final user = ref.watch(currentUserProvider).valueOrNull;
    final isDesktop = Responsive.isDesktop(context);
    final userEmail = user?.email ?? '';

    // Mock/Streamed conversations list
    final conversationsStream = ref.watch(firestoreServiceProvider).watchUserConversations(userEmail);

    return StreamBuilder<List<ChatMessage>>(
      stream: conversationsStream,
      builder: (context, snapshot) {
        final messages = snapshot.data ?? [];
        
        // Group by conversation
        final conversationMap = <String, ChatMessage>{};
        for (final m in messages) {
          final otherUser = m.senderEmail == userEmail ? m.recipientEmail : m.senderEmail;
          final convId = m.conversationId ?? otherUser;
          if (!conversationMap.containsKey(convId)) {
            conversationMap[convId] = m;
          }
        }
        final conversationList = conversationMap.values.toList();

        if (isDesktop) {
          return Padding(
            padding: Responsive.pagePadding(context),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 1280),
                child: Container(
                  height: MediaQuery.of(context).size.height - 140,
                  decoration: BoxDecoration(
                    color: AppColors.surface,
                    borderRadius: BorderRadius.circular(16),
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withValues(alpha: 0.04),
                        blurRadius: 16,
                        offset: const Offset(0, 4),
                      ),
                    ],
                  ),
                  child: Row(
                    children: [
                      // Conversation List
                      SizedBox(
                        width: 340,
                        child: _ConversationList(
                          conversations: conversationList,
                          currentUserEmail: userEmail,
                          selectedId: _selectedConversationId,
                          onSelect: (convId, email) {
                            setState(() {
                              _selectedConversationId = convId;
                              _selectedRecipientEmail = email;
                            });
                          },
                        ),
                      ),
                      const VerticalDivider(width: 1),
                      // Chat Room
                      Expanded(
                        child: _selectedConversationId != null
                            ? _ChatRoomView(
                                conversationId: _selectedConversationId!,
                                recipientEmail: _selectedRecipientEmail ?? 'Trader',
                                currentUserEmail: userEmail,
                                controller: _messageController,
                                onSend: () => _sendMessage(userEmail),
                              )
                            : const EmptyState(
                                icon: Icons.chat_bubble_outline_rounded,
                                title: 'Select a conversation',
                                subtitle: 'Choose from the left or contact a vehicle owner to start chatting',
                              ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          );
        }

        // Mobile layout
        if (_selectedConversationId != null) {
          return Scaffold(
            appBar: AppBar(
              title: Text(_selectedRecipientEmail ?? 'Chat'),
              leading: IconButton(
                icon: const Icon(Icons.arrow_back),
                onPressed: () => setState(() => _selectedConversationId = null),
              ),
            ),
            body: _ChatRoomView(
              conversationId: _selectedConversationId!,
              recipientEmail: _selectedRecipientEmail ?? 'Trader',
              currentUserEmail: userEmail,
              controller: _messageController,
              onSend: () => _sendMessage(userEmail),
            ),
          );
        }

        return Scaffold(
          appBar: AppBar(
            title: const Text('Messages'),
          ),
          body: _ConversationList(
            conversations: conversationList,
            currentUserEmail: userEmail,
            selectedId: _selectedConversationId,
            onSelect: (convId, email) {
              setState(() {
                _selectedConversationId = convId;
                _selectedRecipientEmail = email;
              });
            },
          ),
        );
      },
    );
  }

  void _sendMessage(String userEmail) {
    final text = _messageController.text.trim();
    if (text.isEmpty || _selectedConversationId == null || _selectedRecipientEmail == null) return;

    ref.read(firestoreServiceProvider).sendMessage({
      'conversation_id': _selectedConversationId,
      'sender_email': userEmail,
      'recipient_email': _selectedRecipientEmail,
      'content': text,
      'read': false,
    });
    _messageController.clear();
  }
}

class _ConversationList extends StatelessWidget {
  final List<ChatMessage> conversations;
  final String currentUserEmail;
  final String? selectedId;
  final Function(String convId, String email) onSelect;

  const _ConversationList({
    required this.conversations,
    required this.currentUserEmail,
    this.selectedId,
    required this.onSelect,
  });

  @override
  Widget build(BuildContext context) {
    if (conversations.isEmpty) {
      return const EmptyState(
        icon: Icons.chat_outlined,
        title: 'No conversations yet',
        subtitle: 'Messages from buyers or swap partners will appear here.',
      );
    }

    return ListView.separated(
      itemCount: conversations.length,
      separatorBuilder: (_, _) => const Divider(height: 1),
      itemBuilder: (context, index) {
        final chat = conversations[index];
        final otherUser = chat.senderEmail == currentUserEmail ? chat.recipientEmail : chat.senderEmail;
        final convId = chat.conversationId ?? otherUser;
        final isSelected = convId == selectedId;

        return ListTile(
          selected: isSelected,
          selectedTileColor: AppColors.accentSurface.withValues(alpha: 0.5),
          leading: CircleAvatar(
            backgroundColor: AppColors.accent,
            foregroundColor: Colors.white,
            child: Text(otherUser.isNotEmpty ? otherUser[0].toUpperCase() : 'U'),
          ),
          title: Text(
            otherUser,
            style: AppTextStyles.titleSmall.copyWith(
              color: AppColors.textPrimary,
              fontWeight: chat.read || chat.senderEmail == currentUserEmail ? FontWeight.w500 : FontWeight.w700,
            ),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
          subtitle: Text(
            chat.content,
            style: AppTextStyles.bodySmall.copyWith(
              color: AppColors.textSecondary,
            ),
            maxLines: 1,
            overflow: TextOverflow.ellipsis,
          ),
          trailing: chat.createdDate != null
              ? Text(
                  '${chat.createdDate!.hour.toString().padLeft(2, '0')}:${chat.createdDate!.minute.toString().padLeft(2, '0')}',
                  style: AppTextStyles.labelSmall.copyWith(color: AppColors.textTertiary),
                )
              : null,
          onTap: () => onSelect(convId, otherUser),
        );
      },
    );
  }
}

class _ChatRoomView extends ConsumerWidget {
  final String conversationId;
  final String recipientEmail;
  final String currentUserEmail;
  final TextEditingController controller;
  final VoidCallback onSend;

  const _ChatRoomView({
    required this.conversationId,
    required this.recipientEmail,
    required this.currentUserEmail,
    required this.controller,
    required this.onSend,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final messagesStream = ref.watch(firestoreServiceProvider).watchMessages(conversationId);

    return Column(
      children: [
        // Chat Header
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 14),
          decoration: const BoxDecoration(
            border: Border(bottom: BorderSide(color: AppColors.divider)),
          ),
          child: Row(
            children: [
              CircleAvatar(
                backgroundColor: AppColors.primary,
                foregroundColor: Colors.white,
                radius: 18,
                child: Text(recipientEmail.isNotEmpty ? recipientEmail[0].toUpperCase() : 'U'),
              ),
              const SizedBox(width: 12),
              Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(recipientEmail, style: AppTextStyles.titleSmall),
                  Text('Verified Member', style: AppTextStyles.labelSmall.copyWith(color: AppColors.success)),
                ],
              ),
            ],
          ),
        ),
        // Messages Stream
        Expanded(
          child: StreamBuilder<List<ChatMessage>>(
            stream: messagesStream,
            builder: (context, snapshot) {
              final msgs = snapshot.data ?? [];
              if (msgs.isEmpty) {
                return const Center(child: Text('Say hello! Start the conversation.'));
              }
              return ListView.builder(
                padding: const EdgeInsets.all(16),
                itemCount: msgs.length,
                itemBuilder: (context, index) {
                  final msg = msgs[index];
                  final isMe = msg.senderEmail == currentUserEmail;
                  return Align(
                    alignment: isMe ? Alignment.centerRight : Alignment.centerLeft,
                    child: Container(
                      margin: const EdgeInsets.symmetric(vertical: 4),
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                      decoration: BoxDecoration(
                        color: isMe ? AppColors.accent : AppColors.surfaceVariant,
                        borderRadius: BorderRadius.only(
                          topLeft: const Radius.circular(16),
                          topRight: const Radius.circular(16),
                          bottomLeft: Radius.circular(isMe ? 16 : 4),
                          bottomRight: Radius.circular(isMe ? 4 : 16),
                        ),
                      ),
                      constraints: BoxConstraints(maxWidth: MediaQuery.of(context).size.width * 0.7),
                      child: Column(
                        crossAxisAlignment: isMe ? CrossAxisAlignment.end : CrossAxisAlignment.start,
                        children: [
                          Text(
                            msg.content,
                            style: AppTextStyles.bodyMedium.copyWith(
                              color: isMe ? Colors.white : AppColors.textPrimary,
                            ),
                          ),
                          if (msg.createdDate != null) ...[
                            const SizedBox(height: 4),
                            Text(
                              '${msg.createdDate!.hour}:${msg.createdDate!.minute.toString().padLeft(2, '0')}',
                              style: TextStyle(
                                fontSize: 10,
                                color: isMe ? Colors.white70 : AppColors.textTertiary,
                              ),
                            ),
                          ]
                        ],
                      ),
                    ),
                  ).animate().fadeIn(duration: 200.ms);
                },
              );
            },
          ),
        ),
        // Input Bar
        Container(
          padding: const EdgeInsets.all(16),
          decoration: const BoxDecoration(
            border: Border(top: BorderSide(color: AppColors.divider)),
          ),
          child: Row(
            children: [
              Expanded(
                child: TextField(
                  controller: controller,
                  decoration: InputDecoration(
                    hintText: 'Type your message...',
                    contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(24)),
                  ),
                  onSubmitted: (_) => onSend(),
                ),
              ),
              const SizedBox(width: 8),
              IconButton.filled(
                onPressed: onSend,
                icon: const Icon(Icons.send_rounded),
                style: IconButton.styleFrom(
                  backgroundColor: AppColors.accent,
                  foregroundColor: Colors.white,
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
