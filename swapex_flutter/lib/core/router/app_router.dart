import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../services/auth_service.dart';
import '../../features/home/home_screen.dart';
import '../../features/auth/login_screen.dart';
import '../../features/auth/register_screen.dart';
import '../../features/dashboard/dashboard_screen.dart';
import '../../features/browse/browse_screen.dart';
import '../../features/vehicle_details/vehicle_details_screen.dart';
import '../../features/my_vehicles/my_vehicles_screen.dart';
import '../../features/offers/offers_screen.dart';
import '../../features/messages/messages_screen.dart';
import '../../features/profile/profile_screen.dart';
import '../../features/pricing/pricing_screen.dart';
import '../../features/agreements/agreements_screen.dart';
import '../../features/marketplace/marketplace_browse_screen.dart';
import '../../features/marketplace/marketplace_vehicle_details_screen.dart';
import '../../features/marketplace/sale_negotiations_screen.dart';
import '../../features/compare/compare_vehicles_screen.dart';
import '../../features/financing/financing_tools_screen.dart';
import '../../features/saved_searches/saved_searches_screen.dart';
import '../../features/notifications/notification_settings_screen.dart';
import '../../features/escrow/appointment_booking_screen.dart';
import '../../features/admin/admin_dashboard_screen.dart';
import '../../features/admin/admin_users_screen.dart';
import '../../features/admin/admin_vehicles_screen.dart';
import '../../features/admin/admin_disputes_screen.dart';
import '../widgets/app_shell.dart';

final routerProvider = Provider<GoRouter>((ref) {
  final authState = ref.watch(authStateProvider);

  return GoRouter(
    initialLocation: '/',
    debugLogDiagnostics: false,
    redirect: (context, state) {
      final isLoggedIn = authState.valueOrNull != null;
      final isAuthRoute = state.matchedLocation == '/login' ||
          state.matchedLocation == '/register' ||
          state.matchedLocation == '/';
      final isPublicRoute = state.matchedLocation == '/pricing' ||
          state.matchedLocation == '/financing';

      if (isPublicRoute) return null;

      // If not logged in and trying to access protected route
      if (!isLoggedIn && !isAuthRoute) return '/';

      // If logged in and on auth routes, go to dashboard
      if (isLoggedIn && (state.matchedLocation == '/' || state.matchedLocation == '/login')) {
        return '/dashboard';
      }

      return null;
    },
    routes: [
      // ─── Public Routes ───────────────────────────────────
      GoRoute(
        path: '/',
        builder: (context, state) => const HomeScreen(),
      ),
      GoRoute(
        path: '/login',
        builder: (context, state) => const LoginScreen(),
      ),
      GoRoute(
        path: '/register',
        builder: (context, state) => const RegisterScreen(),
      ),
      GoRoute(
        path: '/pricing',
        builder: (context, state) => const PricingScreen(),
      ),

      // ─── Authenticated Routes (with Shell) ───────────────
      ShellRoute(
        builder: (context, state, child) => AppShell(child: child),
        routes: [
          GoRoute(
            path: '/dashboard',
            builder: (context, state) => const DashboardScreen(),
          ),
          GoRoute(
            path: '/browse',
            builder: (context, state) => const BrowseScreen(),
          ),
          GoRoute(
            path: '/vehicle/:id',
            builder: (context, state) => VehicleDetailsScreen(
              vehicleId: state.pathParameters['id']!,
            ),
          ),
          GoRoute(
            path: '/my-vehicles',
            builder: (context, state) => const MyVehiclesScreen(),
          ),
          GoRoute(
            path: '/offers',
            builder: (context, state) => const OffersScreen(),
          ),
          GoRoute(
            path: '/messages',
            builder: (context, state) => const MessagesScreen(),
          ),
          GoRoute(
            path: '/profile',
            builder: (context, state) => const ProfileScreen(),
          ),
          GoRoute(
            path: '/agreements',
            builder: (context, state) => const AgreementsScreen(),
          ),
          GoRoute(
            path: '/marketplace',
            builder: (context, state) => const MarketplaceBrowseScreen(),
          ),
          GoRoute(
            path: '/marketplace/:id',
            builder: (context, state) => MarketplaceVehicleDetailsScreen(
              listingId: state.pathParameters['id']!,
            ),
          ),
          GoRoute(
            path: '/negotiations',
            builder: (context, state) => const SaleNegotiationsScreen(),
          ),
          GoRoute(
            path: '/compare',
            builder: (context, state) => const CompareVehiclesScreen(),
          ),
          GoRoute(
            path: '/financing',
            builder: (context, state) => const FinancingToolsScreen(),
          ),
          GoRoute(
            path: '/saved-searches',
            builder: (context, state) => const SavedSearchesScreen(),
          ),
          GoRoute(
            path: '/appointment-booking',
            builder: (context, state) => const AppointmentBookingScreen(),
          ),
          GoRoute(
            path: '/notification-settings',
            builder: (context, state) => const NotificationSettingsScreen(),
          ),

          // ─── Admin Routes ────────────────────────────────
          GoRoute(
            path: '/admin',
            builder: (context, state) => const AdminDashboardScreen(),
          ),
          GoRoute(
            path: '/admin/users',
            builder: (context, state) => const AdminUsersScreen(),
          ),
          GoRoute(
            path: '/admin/vehicles',
            builder: (context, state) => const AdminVehiclesScreen(),
          ),
          GoRoute(
            path: '/admin/disputes',
            builder: (context, state) => const AdminDisputesScreen(),
          ),
        ],
      ),
    ],
    errorBuilder: (context, state) => Scaffold(
      body: Center(
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Icon(Icons.error_outline, size: 64, color: Colors.grey),
            const SizedBox(height: 16),
            Text('Page not found', style: Theme.of(context).textTheme.headlineSmall),
            const SizedBox(height: 8),
            TextButton(
              onPressed: () => context.go('/'),
              child: const Text('Go Home'),
            ),
          ],
        ),
      ),
    ),
  );
});
