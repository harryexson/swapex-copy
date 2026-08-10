import 'package:firebase_auth/firebase_auth.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../models/user_model.dart';
import 'firestore_service.dart';

/// Auth service wrapping Firebase Auth
class AuthService {
  final FirebaseAuth _auth = FirebaseAuth.instance;
  final FirestoreService _firestore = FirestoreService();

  /// Current Firebase user
  User? get currentFirebaseUser => _auth.currentUser;

  /// Auth state stream
  Stream<User?> get authStateChanges => _auth.authStateChanges();

  /// Sign in with email/password
  Future<AppUser?> signInWithEmail(String email, String password) async {
    final result = await _auth.signInWithEmailAndPassword(
      email: email,
      password: password,
    );
    if (result.user == null) return null;
    return _getOrCreateProfile(result.user!);
  }

  /// Register with email/password
  Future<AppUser?> registerWithEmail({
    required String email,
    required String password,
    required String fullName,
  }) async {
    final result = await _auth.createUserWithEmailAndPassword(
      email: email,
      password: password,
    );
    if (result.user == null) return null;

    // Create user profile in Firestore
    final appUser = AppUser(
      uid: result.user!.uid,
      email: email,
      fullName: fullName,
      role: 'user',
      membershipStatus: 'trial',
      createdDate: DateTime.now(),
    );
    await _firestore.createUser(appUser);
    return appUser;
  }

  /// Get current user profile
  Future<AppUser?> getCurrentUser() async {
    final fbUser = _auth.currentUser;
    if (fbUser == null) return null;
    return _firestore.getUser(fbUser.uid);
  }

  /// Sign out
  Future<void> signOut() async {
    await _auth.signOut();
  }

  /// Password reset
  Future<void> resetPassword(String email) async {
    await _auth.sendPasswordResetEmail(email: email);
  }

  /// Get or create user profile after auth
  Future<AppUser?> _getOrCreateProfile(User fbUser) async {
    var profile = await _firestore.getUser(fbUser.uid);
    if (profile == null) {
      profile = AppUser(
        uid: fbUser.uid,
        email: fbUser.email ?? '',
        fullName: fbUser.displayName ?? 'User',
        avatarUrl: fbUser.photoURL,
        role: 'user',
        membershipStatus: 'trial',
        createdDate: DateTime.now(),
      );
      await _firestore.createUser(profile);
    }
    return profile;
  }
}

// ─── Providers ─────────────────────────────────────────────
final authServiceProvider = Provider<AuthService>((ref) => AuthService());

final authStateProvider = StreamProvider<User?>((ref) {
  return ref.watch(authServiceProvider).authStateChanges;
});

final currentUserProvider = FutureProvider<AppUser?>((ref) async {
  final authState = ref.watch(authStateProvider);
  return authState.when(
    data: (user) async {
      if (user == null) return null;
      return ref.read(authServiceProvider).getCurrentUser();
    },
    loading: () => null,
    error: (err, stack) => null,
  );
});
