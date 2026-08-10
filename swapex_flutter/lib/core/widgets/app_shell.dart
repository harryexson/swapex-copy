import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../theme/app_colors.dart';
import '../theme/responsive.dart';
import '../services/auth_service.dart';
import '../providers/app_providers.dart';
import 'app_sidebar.dart';

/// Responsive app shell: sidebar on desktop, bottom nav on mobile
class AppShell extends ConsumerStatefulWidget {
  final Widget child;

  const AppShell({super.key, required this.child});

  @override
  ConsumerState<AppShell> createState() => _AppShellState();
}

class _AppShellState extends ConsumerState<AppShell> {
  int _selectedIndex = 0;

  static const _mobileNavItems = [
    _NavItem(icon: Icons.dashboard_rounded, label: 'Home', path: '/dashboard'),
    _NavItem(icon: Icons.directions_car_rounded, label: 'Browse', path: '/browse'),
    _NavItem(icon: Icons.swap_horiz_rounded, label: 'Offers', path: '/offers'),
    _NavItem(icon: Icons.chat_bubble_outline_rounded, label: 'Messages', path: '/messages'),
    _NavItem(icon: Icons.person_outline_rounded, label: 'Profile', path: '/profile'),
  ];

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _updateSelectedIndex();
  }

  void _updateSelectedIndex() {
    final location = GoRouterState.of(context).matchedLocation;
    for (int i = 0; i < _mobileNavItems.length; i++) {
      if (location.startsWith(_mobileNavItems[i].path)) {
        if (_selectedIndex != i) {
          setState(() => _selectedIndex = i);
        }
        return;
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDesktop = Responsive.isDesktop(context);

    if (isDesktop) {
      return _DesktopLayout(child: widget.child);
    }
    return _MobileLayout(
      selectedIndex: _selectedIndex,
      onTap: (index) {
        setState(() => _selectedIndex = index);
        context.go(_mobileNavItems[index].path);
      },
      child: widget.child,
    );
  }
}

/// Desktop: sidebar + content
class _DesktopLayout extends ConsumerWidget {
  final Widget child;
  const _DesktopLayout({required this.child});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final user = ref.watch(currentUserProvider).valueOrNull;
    final unreadCount = ref.watch(unreadCountProvider).valueOrNull ?? 0;

    return Scaffold(
      body: Row(
        children: [
          AppSidebar(
            currentPath: GoRouterState.of(context).matchedLocation,
            userName: user?.fullName ?? '',
            userEmail: user?.email ?? '',
            userInitials: user?.initials ?? 'U',
            isAdmin: user?.isAdmin ?? false,
            membershipStatus: user?.membershipStatus,
            unreadMessages: unreadCount,
            onLogout: () => ref.read(authServiceProvider).signOut(),
          ),
          // Vertical divider
          Container(width: 1, color: AppColors.divider),
          // Main content
          Expanded(
            child: Column(
              children: [
                _DesktopTopBar(
                  unreadNotifications:
                      ref.watch(unreadNotificationsCountProvider),
                ),
                Expanded(
                  child: child,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

/// Desktop top bar
class _DesktopTopBar extends StatelessWidget {
  final int unreadNotifications;
  const _DesktopTopBar({required this.unreadNotifications});

  @override
  Widget build(BuildContext context) {
    return Container(
      height: 64,
      decoration: const BoxDecoration(
        color: AppColors.surface,
        border: Border(bottom: BorderSide(color: AppColors.divider)),
      ),
      padding: const EdgeInsets.symmetric(horizontal: 24),
      child: Row(
        children: [
          const Spacer(),
          // Notification bell
          Stack(
            children: [
              IconButton(
                icon: const Icon(Icons.notifications_outlined, size: 22),
                onPressed: () {},
                color: AppColors.textSecondary,
              ),
              if (unreadNotifications > 0)
                Positioned(
                  right: 8,
                  top: 8,
                  child: Container(
                    padding: const EdgeInsets.all(4),
                    decoration: const BoxDecoration(
                      color: AppColors.accent,
                      shape: BoxShape.circle,
                    ),
                    constraints: const BoxConstraints(minWidth: 16, minHeight: 16),
                    child: Text(
                      '$unreadNotifications',
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 10,
                        fontWeight: FontWeight.w700,
                      ),
                      textAlign: TextAlign.center,
                    ),
                  ),
                ),
            ],
          ),
        ],
      ),
    );
  }
}

/// Mobile: content + bottom nav
class _MobileLayout extends ConsumerWidget {
  final int selectedIndex;
  final ValueChanged<int> onTap;
  final Widget child;

  const _MobileLayout({
    required this.selectedIndex,
    required this.onTap,
    required this.child,
  });

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final unreadCount = ref.watch(unreadCountProvider).valueOrNull ?? 0;

    return Scaffold(
      body: child,
      bottomNavigationBar: Container(
        decoration: BoxDecoration(
          color: AppColors.surface,
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.08),
              blurRadius: 20,
              offset: const Offset(0, -4),
            ),
          ],
        ),
        child: SafeArea(
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceAround,
              children: List.generate(
                _AppShellState._mobileNavItems.length,
                (index) {
                  final item = _AppShellState._mobileNavItems[index];
                  final isSelected = index == selectedIndex;
                  return _MobileNavItem(
                    icon: item.icon,
                    label: item.label,
                    isSelected: isSelected,
                    badge: item.label == 'Messages' && unreadCount > 0
                        ? unreadCount
                        : null,
                    onTap: () => onTap(index),
                  );
                },
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _MobileNavItem extends StatelessWidget {
  final IconData icon;
  final String label;
  final bool isSelected;
  final int? badge;
  final VoidCallback onTap;

  const _MobileNavItem({
    required this.icon,
    required this.label,
    required this.isSelected,
    this.badge,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      behavior: HitTestBehavior.opaque,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        decoration: BoxDecoration(
          color: isSelected ? AppColors.accentSurface : Colors.transparent,
          borderRadius: BorderRadius.circular(12),
        ),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Stack(
              clipBehavior: Clip.none,
              children: [
                Icon(
                  icon,
                  size: 24,
                  color: isSelected ? AppColors.accent : AppColors.textTertiary,
                ),
                if (badge != null)
                  Positioned(
                    right: -8,
                    top: -4,
                    child: Container(
                      padding: const EdgeInsets.all(3),
                      decoration: const BoxDecoration(
                        color: AppColors.error,
                        shape: BoxShape.circle,
                      ),
                      constraints: const BoxConstraints(minWidth: 16, minHeight: 16),
                      child: Text(
                        '$badge',
                        style: const TextStyle(
                          color: Colors.white,
                          fontSize: 9,
                          fontWeight: FontWeight.w700,
                        ),
                        textAlign: TextAlign.center,
                      ),
                    ),
                  ),
              ],
            ),
            const SizedBox(height: 4),
            Text(
              label,
              style: TextStyle(
                fontSize: 11,
                fontWeight: isSelected ? FontWeight.w600 : FontWeight.w500,
                color: isSelected ? AppColors.accent : AppColors.textTertiary,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _NavItem {
  final IconData icon;
  final String label;
  final String path;
  const _NavItem({required this.icon, required this.label, required this.path});
}
