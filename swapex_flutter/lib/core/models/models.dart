/// SWAPEX Data Models — Offer, Message, Agreement, Notification
library;

class Offer {
  final String id;
  final String vehicleOfferedId;
  final String vehicleRequestedId;
  final String offeredBy;
  final String offeredTo;
  final String? message;
  final String status; // 'pending', 'accepted', 'rejected', 'withdrawn', 'countered'
  final double? cashDifference;
  final DateTime? createdDate;
  final DateTime? updatedDate;

  const Offer({
    required this.id,
    required this.vehicleOfferedId,
    required this.vehicleRequestedId,
    required this.offeredBy,
    required this.offeredTo,
    this.message,
    this.status = 'pending',
    this.cashDifference,
    this.createdDate,
    this.updatedDate,
  });

  factory Offer.fromMap(Map<String, dynamic> map, String id) {
    return Offer(
      id: id,
      vehicleOfferedId: map['vehicle_offered_id'] ?? '',
      vehicleRequestedId: map['vehicle_requested_id'] ?? '',
      offeredBy: map['offered_by'] ?? '',
      offeredTo: map['offered_to'] ?? '',
      message: map['message'] as String?,
      status: map['status'] ?? 'pending',
      cashDifference: (map['cash_difference'] as num?)?.toDouble(),
      createdDate: _parseDate(map['created_date']),
      updatedDate: _parseDate(map['updated_date']),
    );
  }

  Map<String, dynamic> toMap() => {
        'vehicle_offered_id': vehicleOfferedId,
        'vehicle_requested_id': vehicleRequestedId,
        'offered_by': offeredBy,
        'offered_to': offeredTo,
        'message': message,
        'status': status,
        'cash_difference': cashDifference,
        'created_date': createdDate?.toIso8601String(),
        'updated_date': updatedDate?.toIso8601String(),
      };
}

class ChatMessage {
  final String id;
  final String senderEmail;
  final String recipientEmail;
  final String? conversationId;
  final String content;
  final bool read;
  final String? vehicleId;
  final String? offerType;
  final DateTime? createdDate;

  const ChatMessage({
    required this.id,
    required this.senderEmail,
    required this.recipientEmail,
    this.conversationId,
    required this.content,
    this.read = false,
    this.vehicleId,
    this.offerType,
    this.createdDate,
  });

  factory ChatMessage.fromMap(Map<String, dynamic> map, String id) {
    return ChatMessage(
      id: id,
      senderEmail: map['sender_email'] ?? '',
      recipientEmail: map['recipient_email'] ?? '',
      conversationId: map['conversation_id'] as String?,
      content: map['content'] ?? '',
      read: map['read'] ?? false,
      vehicleId: map['vehicle_id'] as String?,
      offerType: map['offer_type'] as String?,
      createdDate: _parseDate(map['created_date']),
    );
  }

  Map<String, dynamic> toMap() => {
        'sender_email': senderEmail,
        'recipient_email': recipientEmail,
        'conversation_id': conversationId,
        'content': content,
        'read': read,
        'vehicle_id': vehicleId,
        'offer_type': offerType,
        'created_date': createdDate?.toIso8601String(),
      };
}

class Agreement {
  final String id;
  final String type; // 'swap', 'sale'
  final String status; // 'draft', 'pending_signatures', 'signed', 'completed', 'cancelled'
  final String party1Email;
  final String party2Email;
  final String? vehicle1Id;
  final String? vehicle2Id;
  final double? agreedValue;
  final String? terms;
  final DateTime? createdDate;
  final DateTime? signedDate;

  const Agreement({
    required this.id,
    required this.type,
    this.status = 'draft',
    required this.party1Email,
    required this.party2Email,
    this.vehicle1Id,
    this.vehicle2Id,
    this.agreedValue,
    this.terms,
    this.createdDate,
    this.signedDate,
  });

  factory Agreement.fromMap(Map<String, dynamic> map, String id) {
    return Agreement(
      id: id,
      type: map['type'] ?? 'swap',
      status: map['status'] ?? 'draft',
      party1Email: map['party1_email'] ?? '',
      party2Email: map['party2_email'] ?? '',
      vehicle1Id: map['vehicle1_id'] as String?,
      vehicle2Id: map['vehicle2_id'] as String?,
      agreedValue: (map['agreed_value'] as num?)?.toDouble(),
      terms: map['terms'] as String?,
      createdDate: _parseDate(map['created_date']),
      signedDate: _parseDate(map['signed_date']),
    );
  }

  Map<String, dynamic> toMap() => {
        'type': type,
        'status': status,
        'party1_email': party1Email,
        'party2_email': party2Email,
        'vehicle1_id': vehicle1Id,
        'vehicle2_id': vehicle2Id,
        'agreed_value': agreedValue,
        'terms': terms,
        'created_date': createdDate?.toIso8601String(),
        'signed_date': signedDate?.toIso8601String(),
      };
}

class AppNotification {
  final String id;
  final String userEmail;
  final String type;
  final String title;
  final String message;
  final String? link;
  final bool read;
  final DateTime? createdDate;

  const AppNotification({
    required this.id,
    required this.userEmail,
    required this.type,
    required this.title,
    required this.message,
    this.link,
    this.read = false,
    this.createdDate,
  });

  factory AppNotification.fromMap(Map<String, dynamic> map, String id) {
    return AppNotification(
      id: id,
      userEmail: map['user_email'] ?? '',
      type: map['type'] ?? '',
      title: map['title'] ?? '',
      message: map['message'] ?? '',
      link: map['link'] as String?,
      read: map['read'] ?? false,
      createdDate: _parseDate(map['created_date']),
    );
  }

  Map<String, dynamic> toMap() => {
        'user_email': userEmail,
        'type': type,
        'title': title,
        'message': message,
        'link': link,
        'read': read,
        'created_date': createdDate?.toIso8601String(),
      };
}

class SaleListing {
  final String id;
  final String vehicleId;
  final String sellerEmail;
  final double askingPrice;
  final String status; // 'active', 'sold', 'pending', 'removed'
  final bool featured;
  final DateTime? createdDate;

  const SaleListing({
    required this.id,
    required this.vehicleId,
    required this.sellerEmail,
    required this.askingPrice,
    this.status = 'active',
    this.featured = false,
    this.createdDate,
  });

  factory SaleListing.fromMap(Map<String, dynamic> map, String id) {
    return SaleListing(
      id: id,
      vehicleId: map['vehicle_id'] ?? '',
      sellerEmail: map['seller_email'] ?? '',
      askingPrice: (map['asking_price'] as num?)?.toDouble() ?? 0,
      status: map['status'] ?? 'active',
      featured: map['featured'] ?? false,
      createdDate: _parseDate(map['created_date']),
    );
  }

  Map<String, dynamic> toMap() => {
        'vehicle_id': vehicleId,
        'seller_email': sellerEmail,
        'asking_price': askingPrice,
        'status': status,
        'featured': featured,
        'created_date': createdDate?.toIso8601String(),
      };
}

DateTime? _parseDate(dynamic value) {
  if (value == null) return null;
  if (value is DateTime) return value;
  return DateTime.tryParse(value.toString());
}
