import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/theme/responsive.dart';
import '../../core/widgets/shared_widgets.dart';

class AdminDashboardScreen extends ConsumerWidget {
  const AdminDashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final isDesktop = Responsive.isDesktop(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Admin Back Office Dashboard'),
      ),
      body: SingleChildScrollView(
        padding: Responsive.pagePadding(context),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 1200),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Platform Overview', style: AppTextStyles.headlineLarge),
                        Text('System health, verifications, and dispute management', style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary)),
                      ],
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                      decoration: BoxDecoration(
                        color: AppColors.primary,
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: const Row(
                        children: [
                          Icon(Icons.shield, color: AppColors.accent, size: 16),
                          SizedBox(width: 6),
                          Text('Super Admin Mode', style: TextStyle(color: Colors.white, fontWeight: FontWeight.bold, fontSize: 12)),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 28),

                // Metrics Grid
                GridView.count(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  crossAxisCount: isDesktop ? 4 : (Responsive.isTablet(context) ? 2 : 1),
                  crossAxisSpacing: 16,
                  mainAxisSpacing: 16,
                  childAspectRatio: isDesktop ? 1.4 : 2.0,
                  children: const [
                    StatsCard(
                      title: 'Total Users',
                      value: '10,482',
                      subtitle: '+142 this week',
                      icon: Icons.people_outline,
                      iconBg: AppColors.infoLight,
                      iconColor: AppColors.info,
                    ),
                    StatsCard(
                      title: 'Active Vehicles',
                      value: '5,120',
                      subtitle: 'Exchange & Sale',
                      icon: Icons.directions_car_outlined,
                      iconBg: AppColors.successLight,
                      iconColor: AppColors.success,
                    ),
                    StatsCard(
                      title: 'Pending Verifications',
                      value: '18',
                      subtitle: 'VinAudit & Title docs',
                      icon: Icons.verified_user_outlined,
                      iconBg: AppColors.warningLight,
                      iconColor: AppColors.accentDark,
                    ),
                    StatsCard(
                      title: 'Active Disputes',
                      value: '2',
                      subtitle: 'Requires arbitration',
                      icon: Icons.gavel_outlined,
                      iconBg: AppColors.errorLight,
                      iconColor: AppColors.error,
                    ),
                  ],
                ),
                const SizedBox(height: 32),

                // Quick Navigation Grid
                Text('Management Areas', style: AppTextStyles.titleMedium),
                const SizedBox(height: 16),

                GridView.count(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  crossAxisCount: isDesktop ? 3 : 1,
                  crossAxisSpacing: 16,
                  mainAxisSpacing: 16,
                  childAspectRatio: isDesktop ? 1.6 : 2.5,
                  children: [
                    _AdminNavCard(
                      icon: Icons.people_alt_outlined,
                      title: 'User Management',
                      subtitle: 'View user profiles, memberships, bans, and activity logs.',
                      onTap: () => context.go('/admin/users'),
                    ),
                    _AdminNavCard(
                      icon: Icons.car_rental_outlined,
                      title: 'Vehicle Verification',
                      subtitle: 'Inspect submitted ownership documents and approve listings.',
                      onTap: () => context.go('/admin/vehicles'),
                    ),
                    _AdminNavCard(
                      icon: Icons.gavel_outlined,
                      title: 'Dispute Arbitration',
                      subtitle: 'Arbitrate escrow transactions and swap condition claims.',
                      onTap: () => context.go('/admin/disputes'),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _AdminNavCard extends StatelessWidget {
  final IconData icon;
  final String title;
  final String subtitle;
  final VoidCallback onTap;

  const _AdminNavCard({
    required this.icon,
    required this.title,
    required this.subtitle,
    required this.onTap,
  });

  @override
  Widget build(BuildContext context) {
    return ElevatedCard(
      onTap: onTap,
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Container(
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: AppColors.accentSurface,
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Icon(icon, color: AppColors.accentDark, size: 22),
              ),
              const Icon(Icons.arrow_forward_ios_rounded, size: 14, color: AppColors.textTertiary),
            ],
          ),
          const SizedBox(height: 16),
          Text(title, style: AppTextStyles.titleSmall),
          const SizedBox(height: 6),
          Text(subtitle, style: AppTextStyles.bodySmall.copyWith(color: AppColors.textSecondary)),
        ],
      ),
    );
  }
}
