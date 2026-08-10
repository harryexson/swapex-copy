import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../services/firestore_service.dart';
import '../services/auth_service.dart';
import '../models/vehicle_model.dart';
import '../models/models.dart';

// ─── Firestore Service Provider ──────────────────────────────
final firestoreServiceProvider = Provider<FirestoreService>((ref) {
  return FirestoreService();
});

// ─── Vehicle Providers ───────────────────────────────────────

/// All active vehicles (for browse)
final allVehiclesProvider = StreamProvider<List<Vehicle>>((ref) {
  final service = ref.watch(firestoreServiceProvider);
  return service.watchVehicles(status: 'active').map((vehicles) {
    if (vehicles.isEmpty) {
      return Vehicle.sampleInspirationVehicles;
    }
    return vehicles;
  }).handleError((_) => Vehicle.sampleInspirationVehicles);
});

/// Current user's vehicles
final myVehiclesProvider = StreamProvider<List<Vehicle>>((ref) {
  final user = ref.watch(currentUserProvider).valueOrNull;
  if (user == null) return Stream.value([]);
  final service = ref.watch(firestoreServiceProvider);
  return service.watchVehicles().map(
      (vehicles) => vehicles.where((v) => v.createdBy == user.email).toList());
});

/// Single vehicle by ID
final vehicleByIdProvider =
    FutureProvider.family<Vehicle?, String>((ref, id) async {
  final service = ref.read(firestoreServiceProvider);
  return service.getVehicle(id);
});

// ─── Offer Providers ─────────────────────────────────────────

/// Current user's offers (sent and received)
final offersProvider = StreamProvider<List<Offer>>((ref) {
  final user = ref.watch(currentUserProvider).valueOrNull;
  if (user == null) return Stream.value([]);
  final service = ref.watch(firestoreServiceProvider);
  return service.watchOffers(user.email);
});

/// Pending offers count
final pendingOffersCountProvider = Provider<int>((ref) {
  final offers = ref.watch(offersProvider).valueOrNull ?? [];
  return offers.where((o) => o.status == 'pending').length;
});

// ─── Message Providers ───────────────────────────────────────

/// Unread message count
final unreadCountProvider = FutureProvider<int>((ref) async {
  final user = ref.watch(currentUserProvider).valueOrNull;
  if (user == null) return 0;
  final service = ref.read(firestoreServiceProvider);
  return service.getUnreadCount(user.email);
});

/// Chat messages for a conversation
final chatMessagesProvider =
    StreamProvider.family<List<ChatMessage>, String>((ref, conversationId) {
  final service = ref.watch(firestoreServiceProvider);
  return service.watchMessages(conversationId);
});

// ─── Agreement Providers ─────────────────────────────────────

final agreementsProvider = StreamProvider<List<Agreement>>((ref) {
  final user = ref.watch(currentUserProvider).valueOrNull;
  if (user == null) return Stream.value([]);
  final service = ref.watch(firestoreServiceProvider);
  return service.watchAgreements(user.email);
});

// ─── Notification Providers ──────────────────────────────────

final notificationsProvider = StreamProvider<List<AppNotification>>((ref) {
  final user = ref.watch(currentUserProvider).valueOrNull;
  if (user == null) return Stream.value([]);
  final service = ref.watch(firestoreServiceProvider);
  return service.watchNotifications(user.email);
});

final unreadNotificationsCountProvider = Provider<int>((ref) {
  final notifications = ref.watch(notificationsProvider).valueOrNull ?? [];
  return notifications.where((n) => !n.read).length;
});

// ─── Sale Listing Providers ──────────────────────────────────

final saleListingsProvider = StreamProvider<List<SaleListing>>((ref) {
  final service = ref.watch(firestoreServiceProvider);
  return service.watchSaleListings(status: 'active');
});
