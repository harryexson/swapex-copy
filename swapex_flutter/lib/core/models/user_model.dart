/// SWAPEX Data Models — User
class AppUser {
  final String uid;
  final String email;
  final String fullName;
  final String? phone;
  final String? avatarUrl;
  final String role; // 'user' or 'admin'
  final String? membershipStatus; // 'active', 'inactive', 'trial'
  final String? membershipTier; // 'free', 'exchange', 'marketplace', 'bundle'
  final String? stripeCustomerId;
  final Map<String, dynamic>? wishlist;
  final Map<String, dynamic>? preferences;
  final DateTime? createdDate;

  const AppUser({
    required this.uid,
    required this.email,
    required this.fullName,
    this.phone,
    this.avatarUrl,
    this.role = 'user',
    this.membershipStatus,
    this.membershipTier,
    this.stripeCustomerId,
    this.wishlist,
    this.preferences,
    this.createdDate,
  });

  factory AppUser.fromMap(Map<String, dynamic> map, String uid) {
    return AppUser(
      uid: uid,
      email: map['email'] ?? '',
      fullName: map['full_name'] ?? '',
      phone: map['phone'],
      avatarUrl: map['avatar_url'],
      role: map['role'] ?? 'user',
      membershipStatus: map['membership_status'],
      membershipTier: map['membership_tier'],
      stripeCustomerId: map['stripe_customer_id'],
      wishlist: map['wishlist'] as Map<String, dynamic>?,
      preferences: map['preferences'] as Map<String, dynamic>?,
      createdDate: map['created_date'] != null
          ? DateTime.tryParse(map['created_date'].toString())
          : null,
    );
  }

  Map<String, dynamic> toMap() {
    return {
      'email': email,
      'full_name': fullName,
      'phone': phone,
      'avatar_url': avatarUrl,
      'role': role,
      'membership_status': membershipStatus,
      'membership_tier': membershipTier,
      'stripe_customer_id': stripeCustomerId,
      'wishlist': wishlist,
      'preferences': preferences,
      'created_date': createdDate?.toIso8601String(),
    };
  }

  String get initials {
    final parts = fullName.split(' ');
    if (parts.length >= 2) {
      return '${parts[0][0]}${parts[1][0]}'.toUpperCase();
    }
    return fullName.isNotEmpty ? fullName[0].toUpperCase() : 'U';
  }

  bool get isAdmin => role == 'admin';
  bool get hasActiveSubscription => membershipStatus == 'active';
}
