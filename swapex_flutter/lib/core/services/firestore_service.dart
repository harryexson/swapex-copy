import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import '../models/user_model.dart';
import '../models/vehicle_model.dart';
import '../models/models.dart';

/// Firestore database service — replaces Base44 SDK entity operations
class FirestoreService {
  final FirebaseFirestore _db = FirebaseFirestore.instance;

  // ─── Users ─────────────────────────────────────────────────
  CollectionReference<Map<String, dynamic>> get _usersRef =>
      _db.collection('users');

  Future<AppUser?> getUser(String uid) async {
    final doc = await _usersRef.doc(uid).get();
    if (!doc.exists) return null;
    return AppUser.fromMap(doc.data()!, uid);
  }

  Future<AppUser?> getUserByEmail(String email) async {
    final query = await _usersRef.where('email', isEqualTo: email).limit(1).get();
    if (query.docs.isEmpty) return null;
    final doc = query.docs.first;
    return AppUser.fromMap(doc.data(), doc.id);
  }

  Future<void> createUser(AppUser user) async {
    await _usersRef.doc(user.uid).set(user.toMap());
  }

  Future<void> updateUser(String uid, Map<String, dynamic> data) async {
    await _usersRef.doc(uid).update(data);
  }

  // ─── Vehicles ──────────────────────────────────────────────
  CollectionReference<Map<String, dynamic>> get _vehiclesRef =>
      _db.collection('vehicles');

  Stream<List<Vehicle>> watchVehicles({String? status}) {
    Query<Map<String, dynamic>> query = _vehiclesRef.orderBy('created_date', descending: true);
    if (status != null) {
      query = query.where('status', isEqualTo: status);
    }
    return query.snapshots().map((snap) =>
        snap.docs.map((d) => Vehicle.fromMap(d.data(), d.id)).toList());
  }

  Future<List<Vehicle>> getVehicles({String? status, String? createdBy}) async {
    Query<Map<String, dynamic>> query = _vehiclesRef;
    if (status != null) query = query.where('status', isEqualTo: status);
    if (createdBy != null) query = query.where('created_by', isEqualTo: createdBy);
    query = query.orderBy('created_date', descending: true);
    final snap = await query.get();
    return snap.docs.map((d) => Vehicle.fromMap(d.data(), d.id)).toList();
  }

  Future<Vehicle?> getVehicle(String id) async {
    final doc = await _vehiclesRef.doc(id).get();
    if (!doc.exists) return null;
    return Vehicle.fromMap(doc.data()!, id);
  }

  Future<String> createVehicle(Map<String, dynamic> data) async {
    final doc = await _vehiclesRef.add({
      ...data,
      'created_date': DateTime.now().toIso8601String(),
    });
    return doc.id;
  }

  Future<void> updateVehicle(String id, Map<String, dynamic> data) async {
    await _vehiclesRef.doc(id).update(data);
  }

  Future<void> deleteVehicle(String id) async {
    await _vehiclesRef.doc(id).delete();
  }

  // ─── Offers ────────────────────────────────────────────────
  CollectionReference<Map<String, dynamic>> get _offersRef =>
      _db.collection('offers');

  Stream<List<Offer>> watchOffers(String userEmail) {
    // Watch offers where user is either sender or receiver
    return _offersRef
        .where(Filter.or(
          Filter('offered_by', isEqualTo: userEmail),
          Filter('offered_to', isEqualTo: userEmail),
        ))
        .orderBy('created_date', descending: true)
        .snapshots()
        .map((snap) =>
            snap.docs.map((d) => Offer.fromMap(d.data(), d.id)).toList());
  }

  Future<String> createOffer(Map<String, dynamic> data) async {
    final doc = await _offersRef.add({
      ...data,
      'created_date': DateTime.now().toIso8601String(),
    });
    return doc.id;
  }

  Future<void> updateOffer(String id, Map<String, dynamic> data) async {
    await _offersRef.doc(id).update(data);
  }

  // ─── Messages ──────────────────────────────────────────────
  CollectionReference<Map<String, dynamic>> get _messagesRef =>
      _db.collection('messages');

  Stream<List<ChatMessage>> watchMessages(String conversationId) {
    return _messagesRef
        .where('conversation_id', isEqualTo: conversationId)
        .orderBy('created_date', descending: false)
        .snapshots()
        .map((snap) =>
            snap.docs.map((d) => ChatMessage.fromMap(d.data(), d.id)).toList());
  }

  Stream<List<ChatMessage>> watchUserConversations(String userEmail) {
    return _messagesRef
        .where(Filter.or(
          Filter('sender_email', isEqualTo: userEmail),
          Filter('recipient_email', isEqualTo: userEmail),
        ))
        .orderBy('created_date', descending: true)
        .snapshots()
        .map((snap) =>
            snap.docs.map((d) => ChatMessage.fromMap(d.data(), d.id)).toList());
  }

  Future<void> sendMessage(Map<String, dynamic> data) async {
    await _messagesRef.add({
      ...data,
      'created_date': DateTime.now().toIso8601String(),
    });
  }

  Future<void> markMessageRead(String id) async {
    await _messagesRef.doc(id).update({'read': true});
  }

  Future<int> getUnreadCount(String userEmail) async {
    final snap = await _messagesRef
        .where('recipient_email', isEqualTo: userEmail)
        .where('read', isEqualTo: false)
        .count()
        .get();
    return snap.count ?? 0;
  }

  // ─── Agreements ────────────────────────────────────────────
  CollectionReference<Map<String, dynamic>> get _agreementsRef =>
      _db.collection('agreements');

  Stream<List<Agreement>> watchAgreements(String userEmail) {
    return _agreementsRef
        .where(Filter.or(
          Filter('party1_email', isEqualTo: userEmail),
          Filter('party2_email', isEqualTo: userEmail),
        ))
        .orderBy('created_date', descending: true)
        .snapshots()
        .map((snap) =>
            snap.docs.map((d) => Agreement.fromMap(d.data(), d.id)).toList());
  }

  Future<Agreement?> getAgreement(String id) async {
    final doc = await _agreementsRef.doc(id).get();
    if (!doc.exists) return null;
    return Agreement.fromMap(doc.data()!, id);
  }

  Future<String> createAgreement(Map<String, dynamic> data) async {
    final doc = await _agreementsRef.add({
      ...data,
      'created_date': DateTime.now().toIso8601String(),
    });
    return doc.id;
  }

  // ─── Notifications ─────────────────────────────────────────
  CollectionReference<Map<String, dynamic>> get _notificationsRef =>
      _db.collection('notifications');

  Stream<List<AppNotification>> watchNotifications(String userEmail) {
    return _notificationsRef
        .where('user_email', isEqualTo: userEmail)
        .orderBy('created_date', descending: true)
        .limit(50)
        .snapshots()
        .map((snap) =>
            snap.docs.map((d) => AppNotification.fromMap(d.data(), d.id)).toList());
  }

  Future<void> markNotificationRead(String id) async {
    await _notificationsRef.doc(id).update({'read': true});
  }

  // ─── Sale Listings ─────────────────────────────────────────
  CollectionReference<Map<String, dynamic>> get _saleListingsRef =>
      _db.collection('sale_listings');

  Stream<List<SaleListing>> watchSaleListings({String? status}) {
    Query<Map<String, dynamic>> query = _saleListingsRef.orderBy('created_date', descending: true);
    if (status != null) query = query.where('status', isEqualTo: status);
    return query.snapshots().map((snap) =>
        snap.docs.map((d) => SaleListing.fromMap(d.data(), d.id)).toList());
  }

  Future<String> createSaleListing(Map<String, dynamic> data) async {
    final doc = await _saleListingsRef.add({
      ...data,
      'created_date': DateTime.now().toIso8601String(),
    });
    return doc.id;
  }
}
