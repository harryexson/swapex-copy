import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/theme/responsive.dart';
import '../../core/providers/app_providers.dart';
import '../../core/services/auth_service.dart';
import '../../core/widgets/shared_widgets.dart';

class OffersScreen extends ConsumerWidget {
  const OffersScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final offers = ref.watch(offersProvider);
    final user = ref.watch(currentUserProvider).valueOrNull;
    final padding = Responsive.pagePadding(context);

    return DefaultTabController(
      length: 2,
      child: Column(
        children: [
          // Header
          Container(
            color: AppColors.surface,
            padding: EdgeInsets.fromLTRB(padding.left, 24, padding.right, 0),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Swap Offers', style: AppTextStyles.headlineLarge.copyWith(color: AppColors.textPrimary)),
                const SizedBox(height: 4),
                Text('Manage your swap offers', style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary)),
                const SizedBox(height: 20),
                TabBar(
                  indicatorSize: TabBarIndicatorSize.label,
                  tabs: [
                    Tab(text: 'Received (${offers.valueOrNull?.where((o) => o.offeredTo == user?.email).length ?? 0})'),
                    Tab(text: 'Sent (${offers.valueOrNull?.where((o) => o.offeredBy == user?.email).length ?? 0})'),
                  ],
                ),
              ],
            ),
          ),

          // Content
          Expanded(
            child: offers.when(
              loading: () => const Center(child: CircularProgressIndicator()),
              error: (e, _) => Center(child: Text('Error: $e')),
              data: (offerList) {
                final received = offerList.where((o) => o.offeredTo == user?.email).toList();
                final sent = offerList.where((o) => o.offeredBy == user?.email).toList();

                return TabBarView(
                  children: [
                    _OfferList(offers: received, isReceived: true),
                    _OfferList(offers: sent, isReceived: false),
                  ],
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}

class _OfferList extends StatelessWidget {
  final List offers;
  final bool isReceived;
  const _OfferList({required this.offers, required this.isReceived});

  @override
  Widget build(BuildContext context) {
    if (offers.isEmpty) {
      return EmptyState(
        icon: isReceived ? Icons.inbox_rounded : Icons.send_rounded,
        title: isReceived ? 'No offers received yet' : 'No offers sent yet',
        subtitle: isReceived ? 'When someone makes you an offer, it will appear here' : 'Browse vehicles and make offers to start swapping',
      );
    }

    return ListView.separated(
      padding: Responsive.pagePadding(context),
      itemCount: offers.length,
      separatorBuilder: (_, _) => const SizedBox(height: 12),
      itemBuilder: (context, i) {
        final offer = offers[i];
        return Container(
          padding: const EdgeInsets.all(20),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(16),
            boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.04), blurRadius: 16, offset: const Offset(0, 4))],
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    isReceived ? 'Offer from ${offer.offeredBy}' : 'Offer to ${offer.offeredTo}',
                    style: AppTextStyles.titleSmall.copyWith(color: AppColors.textPrimary),
                  ),
                  StatusBadge.fromStatus(offer.status),
                ],
              ),
              if (offer.message != null && offer.message!.isNotEmpty) ...[
                const SizedBox(height: 12),
                Text(offer.message!, style: AppTextStyles.bodySmall.copyWith(color: AppColors.textSecondary), maxLines: 2, overflow: TextOverflow.ellipsis),
              ],
              const SizedBox(height: 12),
              Text(offer.createdDate?.toString().split(' ').first ?? '', style: AppTextStyles.labelSmall.copyWith(color: AppColors.textTertiary)),
              if (isReceived && offer.status == 'pending') ...[
                const SizedBox(height: 16),
                Row(
                  children: [
                    Expanded(
                      child: SizedBox(
                        height: 44,
                        child: ElevatedButton(
                          onPressed: () {},
                          style: ElevatedButton.styleFrom(backgroundColor: AppColors.success),
                          child: const Text('Accept'),
                        ),
                      ),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: SizedBox(
                        height: 44,
                        child: OutlinedButton(
                          onPressed: () {},
                          style: OutlinedButton.styleFrom(foregroundColor: AppColors.error, side: const BorderSide(color: AppColors.error)),
                          child: const Text('Decline'),
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ],
          ),
        ).animate().fadeIn(duration: 300.ms, delay: (i * 50).ms);
      },
    );
  }
}
