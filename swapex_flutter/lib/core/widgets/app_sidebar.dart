import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../theme/app_colors.dart';
import '../theme/app_text_styles.dart';

/// Auto Ultimate Minimalist Sidebar Navigation
class AppSidebar extends StatelessWidget {
  final String currentPath;
  final String userName;
  final String userEmail;
  final String userInitials;
  final bool isAdmin;
  final String? membershipStatus;
  final int unreadMessages;
  final VoidCallback onLogout;

  const AppSidebar({
    super.key,
    required this.currentPath,
    required this.userName,
    required this.userEmail,
    required this.userInitials,
    this.isAdmin = false,
    this.membershipStatus,
    this.unreadMessages = 0,
    required this.onLogout,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 240,
      color: AppColors.surface,
      child: Column(
        children: [
          // ─── Auto Ultimate Header Logo ─────────────────────
          Padding(
            padding: const EdgeInsets.fromLTRB(20, 24, 20, 20),
            child: Row(
              children: [
                Container(
                  width: 36,
                  height: 36,
                  decoration: BoxDecoration(
                    color: AppColors.primary,
                    borderRadius: BorderRadius.circular(10),
                  ),
                  child: const Center(
                    child: Icon(Icons.speed_rounded, color: Colors.white, size: 20),
                  ),
                ),
                const SizedBox(width: 12),
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'AUTO',
                      style: AppTextStyles.titleSmall.copyWith(
                        fontWeight: FontWeight.w900,
                        letterSpacing: 1.0,
                        fontSize: 13,
                      ),
                    ),
                    Text(
                      'ULTIMATE',
                      style: AppTextStyles.labelSmall.copyWith(
                        fontWeight: FontWeight.w800,
                        letterSpacing: 1.5,
                        fontSize: 10,
                        color: AppColors.textTertiary,
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
          const Divider(height: 1),

          // ─── Auto Ultimate Navigation Items ────────────────
          Expanded(
            child: ListView(
              padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 10),
              children: [
                _AutoUltimateNavItem(
                  icon: Icons.home_outlined,
                  selectedIcon: Icons.home_rounded,
                  label: 'Home',
                  path: '/dashboard',
                  currentPath: currentPath,
                ),
                _AutoUltimateNavItem(
                  icon: Icons.directions_car_outlined,
                  selectedIcon: Icons.directions_car_rounded,
                  label: 'Vehicles',
                  path: '/browse',
                  currentPath: currentPath,
                ),
                _AutoUltimateNavItem(
                  icon: Icons.assignment_outlined,
                  selectedIcon: Icons.assignment_rounded,
                  label: 'Notes & Offers',
                  path: '/offers',
                  currentPath: currentPath,
                ),
                _AutoUltimateNavItem(
                  icon: Icons.favorite_border_rounded,
                  selectedIcon: Icons.favorite_rounded,
                  label: 'Favourites',
                  path: '/saved-searches',
                  currentPath: currentPath,
                ),
                _AutoUltimateNavItem(
                  icon: Icons.history_rounded,
                  selectedIcon: Icons.history_rounded,
                  label: 'Recents',
                  path: '/agreements',
                  currentPath: currentPath,
                ),
                _AutoUltimateNavItem(
                  icon: Icons.notifications_none_rounded,
                  selectedIcon: Icons.notifications_rounded,
                  label: 'Notifications',
                  path: '/notification-settings',
                  currentPath: currentPath,
                ),
                _AutoUltimateNavItem(
                  icon: Icons.chat_bubble_outline_rounded,
                  selectedIcon: Icons.chat_bubble_rounded,
                  label: 'Chat',
                  path: '/messages',
                  currentPath: currentPath,
                  badge: unreadMessages > 0 ? unreadMessages : null,
                ),

                const SizedBox(height: 16),
                const Padding(
                  padding: EdgeInsets.symmetric(horizontal: 14, vertical: 6),
                  child: Divider(height: 1),
                ),
                const SizedBox(height: 8),

                _AutoUltimateNavItem(
                  icon: Icons.storefront_outlined,
                  selectedIcon: Icons.storefront_rounded,
                  label: 'Marketplace',
                  path: '/marketplace',
                  currentPath: currentPath,
                ),
                _AutoUltimateNavItem(
                  icon: Icons.calculate_outlined,
                  selectedIcon: Icons.calculate_rounded,
                  label: 'Financing',
                  path: '/financing',
                  currentPath: currentPath,
                ),
                _AutoUltimateNavItem(
                  icon: Icons.compare_arrows_rounded,
                  selectedIcon: Icons.compare_arrows_rounded,
                  label: 'Compare',
                  path: '/compare',
                  currentPath: currentPath,
                ),

                if (isAdmin) ...[
                  const SizedBox(height: 8),
                  _AutoUltimateNavItem(
                    icon: Icons.admin_panel_settings_outlined,
                    selectedIcon: Icons.admin_panel_settings_rounded,
                    label: 'Admin Office',
                    path: '/admin',
                    currentPath: currentPath,
                  ),
                ],
              ],
            ),
          ),

          // ─── Footer User Item ──────────────────────────────
          const Divider(height: 1),
          Padding(
            padding: const EdgeInsets.all(16),
            child: Row(
              children: [
                CircleAvatar(
                  backgroundColor: AppColors.primary,
                  radius: 18,
                  child: Text(userInitials, style: const TextStyle(color: Colors.white, fontSize: 12, fontWeight: FontWeight.bold)),
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(userName.isNotEmpty ? userName : 'Driver Member', style: AppTextStyles.titleSmall.copyWith(fontSize: 13), maxLines: 1),
                      Text(userEmail.isNotEmpty ? userEmail : 'driver@swapex.com', style: AppTextStyles.labelSmall.copyWith(color: AppColors.textTertiary, fontSize: 10), maxLines: 1),
                    ],
                  ),
                ),
                IconButton(
                  icon: const Icon(Icons.logout_rounded, size: 18, color: AppColors.textTertiary),
                  onPressed: onLogout,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _AutoUltimateNavItem extends StatelessWidget {
  final IconData icon;
  final IconData selectedIcon;
  final String label;
  final String path;
  final String currentPath;
  final int? badge;

  const _AutoUltimateNavItem({
    required this.icon,
    required this.selectedIcon,
    required this.label,
    required this.path,
    required this.currentPath,
    this.badge,
  });

  @override
  Widget build(BuildContext context) {
    final isSelected = currentPath == path || (path != '/' && currentPath.startsWith('$path/'));

    return Padding(
      padding: const EdgeInsets.only(bottom: 2),
      child: Material(
        color: Colors.transparent,
        borderRadius: BorderRadius.circular(10),
        child: InkWell(
          borderRadius: BorderRadius.circular(10),
          onTap: () => context.go(path),
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
            decoration: BoxDecoration(
              color: isSelected ? AppColors.surfaceVariant : Colors.transparent,
              borderRadius: BorderRadius.circular(10),
            ),
            child: Row(
              children: [
                Icon(
                  isSelected ? selectedIcon : icon,
                  size: 20,
                  color: isSelected ? AppColors.primary : AppColors.textSecondary,
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    label,
                    style: TextStyle(
                      fontSize: 13,
                      fontWeight: isSelected ? FontWeight.w700 : FontWeight.w500,
                      color: isSelected ? AppColors.primary : AppColors.textSecondary,
                    ),
                  ),
                ),
                if (badge != null)
                  Container(
                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                    decoration: BoxDecoration(
                      color: AppColors.accent,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      '$badge',
                      style: const TextStyle(color: Colors.white, fontSize: 10, fontWeight: FontWeight.bold),
                    ),
                  ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
