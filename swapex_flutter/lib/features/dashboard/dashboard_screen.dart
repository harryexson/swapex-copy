import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/theme/responsive.dart';
import '../../core/services/auth_service.dart';
import '../../core/providers/app_providers.dart';
import '../../core/widgets/shared_widgets.dart';
import 'widgets/match_suggestions_widget.dart';

class DashboardScreen extends ConsumerWidget {
  const DashboardScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final user = ref.watch(currentUserProvider);
    final offers = ref.watch(offersProvider);
    final vehicles = ref.watch(myVehiclesProvider);
    final unread = ref.watch(unreadCountProvider);
    final padding = Responsive.pagePadding(context);

    return user.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (_, __) => const Center(child: Text('Error loading user')),
      data: (appUser) {
        if (appUser == null) return const SizedBox.shrink();
        final firstName = appUser.fullName.split(' ').first;

        return SingleChildScrollView(
          padding: padding,
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 1280),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // ─── Welcome Header ────────────────
                  Text('Welcome back, $firstName!', style: AppTextStyles.headlineLarge.copyWith(color: AppColors.textPrimary))
                      .animate().fadeIn(duration: 400.ms),
                  const SizedBox(height: 4),
                  Text("Here's what's happening on SWAPEX", style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary)),
                  const SizedBox(height: 32),

                  // ─── Stats Cards ───────────────────
                  _StatsRow(
                    vehicleCount: vehicles.valueOrNull?.where((v) => v.status == 'active').length ?? 0,
                    pendingOffers: offers.valueOrNull?.where((o) => o.status == 'pending').length ?? 0,
                    unreadMessages: unread.valueOrNull ?? 0,
                  ),
                  const SizedBox(height: 32),

                  // ─── AI Match Suggestions ──────────
                  const MatchSuggestionsWidget(),
                  const SizedBox(height: 32),

                  // ─── Quick Actions ─────────────────
                  Text('Quick Actions', style: AppTextStyles.titleMedium.copyWith(color: AppColors.textPrimary)),
                  const SizedBox(height: 16),
                  _QuickActions(),
                  const SizedBox(height: 32),

                  // ─── Recent Activity ───────────────
                  Text('Recent Activity', style: AppTextStyles.titleMedium.copyWith(color: AppColors.textPrimary)),
                  const SizedBox(height: 16),
                  _RecentActivity(offers: offers.valueOrNull ?? [], userEmail: appUser.email),
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}

class _StatsRow extends StatelessWidget {
  final int vehicleCount;
  final int pendingOffers;
  final int unreadMessages;
  const _StatsRow({required this.vehicleCount, required this.pendingOffers, required this.unreadMessages});

  @override
  Widget build(BuildContext context) {
    final isDesktop = Responsive.isDesktop(context);
    final cards = [
      StatsCard(title: 'My Vehicles', value: '$vehicleCount', subtitle: 'Active listings', icon: Icons.directions_car_rounded, iconBg: AppColors.infoLight, iconColor: AppColors.info),
      StatsCard(title: 'Pending Offers', value: '$pendingOffers', subtitle: 'Awaiting response', icon: Icons.description_outlined, iconBg: AppColors.warningLight, iconColor: AppColors.accentDark),
      StatsCard(title: 'Unread Messages', value: '$unreadMessages', subtitle: 'New conversations', icon: Icons.chat_bubble_outline, iconBg: AppColors.successLight, iconColor: AppColors.success),
    ];

    if (isDesktop) {
      return Row(
        children: cards.asMap().entries.map((e) =>
          Expanded(
            child: Padding(
              padding: EdgeInsets.only(right: e.key < 2 ? 16 : 0),
              child: e.value.animate().fadeIn(duration: 400.ms, delay: (e.key * 100).ms).slideY(begin: 0.1),
            ),
          ),
        ).toList(),
      );
    }
    return Column(
      children: cards.map((c) => Padding(
        padding: const EdgeInsets.only(bottom: 12),
        child: c,
      )).toList(),
    );
  }
}

class _QuickActions extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        _ActionButton(
          icon: Icons.add_rounded,
          label: 'List a New Vehicle',
          color: AppColors.primary,
          textColor: Colors.white,
          onTap: () => context.go('/my-vehicles'),
        ),
        const SizedBox(height: 8),
        _ActionButton(
          icon: Icons.directions_car_rounded,
          label: 'Browse Available Vehicles',
          onTap: () => context.go('/browse'),
        ),
        const SizedBox(height: 8),
        _ActionButton(
          icon: Icons.auto_awesome_rounded,
          label: 'Update Wishlist',
          onTap: () => context.go('/profile'),
        ),
      ].animate(interval: 80.ms).fadeIn(duration: 300.ms).slideX(begin: -0.02),
    );
  }
}

class _ActionButton extends StatelessWidget {
  final IconData icon;
  final String label;
  final Color? color;
  final Color? textColor;
  final VoidCallback onTap;
  const _ActionButton({required this.icon, required this.label, this.color, this.textColor, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return Material(
      color: color ?? AppColors.surface,
      borderRadius: BorderRadius.circular(14),
      child: InkWell(
        onTap: onTap,
        borderRadius: BorderRadius.circular(14),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 18),
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(14),
            border: color == null ? Border.all(color: AppColors.cardBorder) : null,
          ),
          child: Row(
            children: [
              Icon(icon, size: 20, color: textColor ?? AppColors.textPrimary),
              const SizedBox(width: 14),
              Expanded(child: Text(label, style: AppTextStyles.bodyMedium.copyWith(color: textColor ?? AppColors.textPrimary, fontWeight: FontWeight.w600))),
              Icon(Icons.arrow_forward, size: 18, color: textColor ?? AppColors.textTertiary),
            ],
          ),
        ),
      ),
    );
  }
}

class _RecentActivity extends StatelessWidget {
  final List offers;
  final String userEmail;
  const _RecentActivity({required this.offers, required this.userEmail});

  @override
  Widget build(BuildContext context) {
    if (offers.isEmpty) {
      return const EmptyState(
        icon: Icons.history_rounded,
        title: 'No activity yet',
        subtitle: 'Start by listing a vehicle!',
      );
    }
    return Container(
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [BoxShadow(color: Colors.black.withOpacity(0.04), blurRadius: 16, offset: const Offset(0, 4))],
      ),
      child: ListView.separated(
        shrinkWrap: true,
        physics: const NeverScrollableScrollPhysics(),
        itemCount: offers.take(5).length,
        separatorBuilder: (_, __) => const Divider(height: 1),
        itemBuilder: (context, i) {
          final offer = offers[i];
          final isSent = offer.offeredBy == userEmail;
          return ListTile(
            contentPadding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
            title: Text(isSent ? 'You sent an offer' : 'Received an offer', style: AppTextStyles.bodySmall.copyWith(fontWeight: FontWeight.w600)),
            subtitle: Text(offer.createdDate?.toString().split(' ').first ?? '', style: AppTextStyles.labelSmall.copyWith(color: AppColors.textTertiary)),
            trailing: StatusBadge.fromStatus(offer.status),
          );
        },
      ),
    );
  }
}
