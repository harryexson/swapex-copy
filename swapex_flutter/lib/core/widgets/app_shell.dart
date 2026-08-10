import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../theme/app_colors.dart';
import '../theme/responsive.dart';
import '../services/auth_service.dart';
import '../providers/app_providers.dart';
import 'app_sidebar.dart';

/// Responsive app shell: sidebar on desktop, elevated floating island dock on mobile
class AppShell extends ConsumerStatefulWidget {
  final Widget child;

  const AppShell({super.key, required this.child});

  @override
  ConsumerState<AppShell> createState() => _AppShellState();
}

class _AppShellState extends ConsumerState<AppShell> {
  int _selectedIndex = 0;

  static const _mobileNavItems = [
    _NavItem(icon: Icons.home_rounded, unselectedIcon: Icons.home_outlined, label: 'Home', path: '/dashboard'),
    _NavItem(icon: Icons.shopping_cart_rounded, unselectedIcon: Icons.shopping_cart_outlined, label: 'Browse', path: '/browse'),
    _NavItem(icon: Icons.chat_bubble_rounded, unselectedIcon: Icons.chat_bubble_outline_rounded, label: 'Messages', path: '/messages'),
    _NavItem(icon: Icons.credit_card_rounded, unselectedIcon: Icons.credit_card_outlined, label: 'Offers', path: '/offers'),
    _NavItem(icon: Icons.person_rounded, unselectedIcon: Icons.person_outline_rounded, label: 'Profile', path: '/profile'),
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
          Container(width: 1, color: AppColors.divider),
          Expanded(
            child: Column(
              children: [
                _DesktopTopBar(
                  unreadNotifications: ref.watch(unreadNotificationsCountProvider),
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

/// Mobile: content + floating island dock nav (Inspiration Screen 1 & 3)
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
      extendBody: true,
      body: child,
      bottomNavigationBar: SafeArea(
        child: Container(
          margin: const EdgeInsets.fromLTRB(24, 0, 24, 16),
          padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 8),
          decoration: BoxDecoration(
            color: Colors.white.withValues(alpha: 0.95),
            borderRadius: BorderRadius.circular(36),
            border: Border.all(color: const Color(0xFFE2E8F0)),
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.12),
                blurRadius: 28,
                offset: const Offset(0, 8),
              ),
            ],
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceAround,
            children: List.generate(
              _AppShellState._mobileNavItems.length,
              (index) {
                final item = _AppShellState._mobileNavItems[index];
                final isSelected = index == selectedIndex;
                return _FloatingDockItem(
                  icon: isSelected ? item.icon : item.unselectedIcon,
                  isSelected: isSelected,
                  badge: item.label == 'Messages' && unreadCount > 0 ? unreadCount : null,
                  onTap: () => onTap(index),
                );
              },
            ),
          ),
        ),
      ),
    );
  }
}

class _FloatingDockItem extends StatelessWidget {
  final IconData icon;
  final bool isSelected;
  final int? badge;
  final VoidCallback onTap;

  const _FloatingDockItem({
    required this.icon,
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
        duration: const Duration(milliseconds: 220),
        width: 46,
        height: 46,
        decoration: BoxDecoration(
          color: isSelected ? const Color(0xFF0F172A) : Colors.transparent,
          shape: BoxShape.circle,
          boxShadow: isSelected
              ? [
                  BoxShadow(
                    color: Colors.black.withValues(alpha: 0.25),
                    blurRadius: 10,
                    offset: const Offset(0, 3),
                  ),
                ]
              : null,
        ),
        child: Stack(
          alignment: Alignment.center,
          clipBehavior: Clip.none,
          children: [
            Icon(
              icon,
              size: 22,
              color: isSelected ? Colors.white : const Color(0xFF64748B),
            ),
            if (badge != null && badge! > 0)
              Positioned(
                right: 4,
                top: 4,
                child: Container(
                  padding: const EdgeInsets.all(3),
                  decoration: const BoxDecoration(
                    color: Color(0xFFEF4444),
                    shape: BoxShape.circle,
                  ),
                  constraints: const BoxConstraints(minWidth: 14, minHeight: 14),
                  child: Text(
                    '$badge',
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 8,
                      fontWeight: FontWeight.w800,
                    ),
                    textAlign: TextAlign.center,
                  ),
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
  final IconData unselectedIcon;
  final String label;
  final String path;
  const _NavItem({
    required this.icon,
    required this.unselectedIcon,
    required this.label,
    required this.path,
  });
}
