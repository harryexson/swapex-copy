import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/theme/responsive.dart';
import '../../core/providers/app_providers.dart';
import '../../core/widgets/shared_widgets.dart';

class MarketplaceVehicleDetailsScreen extends ConsumerWidget {
  final String listingId;
  const MarketplaceVehicleDetailsScreen({super.key, required this.listingId});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final vehicleAsync = ref.watch(vehicleByIdProvider(listingId));

    return Scaffold(
      appBar: AppBar(
        title: const Text('Marketplace Listing'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => context.pop(),
        ),
      ),
      body: vehicleAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, __) => Center(child: Text('Error: $e')),
        data: (vehicle) {
          if (vehicle == null) {
            return const EmptyState(
              icon: Icons.error_outline,
              title: 'Listing not found',
            );
          }

          final isDesktop = Responsive.isDesktop(context);

          return SingleChildScrollView(
            padding: Responsive.pagePadding(context),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 1200),
                child: isDesktop
                    ? Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Expanded(
                            flex: 3,
                            child: _GalleryAndInfo(vehicle: vehicle),
                          ),
                          const SizedBox(width: 24),
                          Expanded(
                            flex: 2,
                            child: _PurchaseActionCard(vehicle: vehicle),
                          ),
                        ],
                      )
                    : Column(
                        children: [
                          _GalleryAndInfo(vehicle: vehicle),
                          const SizedBox(height: 24),
                          _PurchaseActionCard(vehicle: vehicle),
                        ],
                      ),
              ),
            ),
          );
        },
      ),
    );
  }
}

class _GalleryAndInfo extends StatelessWidget {
  final dynamic vehicle;
  const _GalleryAndInfo({required this.vehicle});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        ClipRRect(
          borderRadius: BorderRadius.circular(16),
          child: CachedNetworkImage(
            imageUrl: vehicle.primaryPhotoUrl,
            height: 380,
            width: double.infinity,
            fit: BoxFit.cover,
          ),
        ),
        const SizedBox(height: 24),
        Text(vehicle.displayName, style: AppTextStyles.headlineMedium),
        const SizedBox(height: 8),
        Text(
          'Location: ${vehicle.locationDisplay}',
          style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary),
        ),
        const SizedBox(height: 20),
        const Divider(),
        const SizedBox(height: 20),
        Text('Vehicle Overview', style: AppTextStyles.titleMedium),
        const SizedBox(height: 12),
        Text(
          vehicle.description ?? 'No extra description provided by seller.',
          style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary, height: 1.6),
        ),
      ],
    );
  }
}

class _PurchaseActionCard extends StatelessWidget {
  final dynamic vehicle;
  const _PurchaseActionCard({required this.vehicle});

  @override
  Widget build(BuildContext context) {
    return ElevatedCard(
      padding: const EdgeInsets.all(28),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Asking Price', style: AppTextStyles.bodySmall.copyWith(color: AppColors.textTertiary)),
          const SizedBox(height: 4),
          Text(
            '\$${vehicle.estimatedValue?.toStringAsFixed(0) ?? 'Contact for Price'}',
            style: AppTextStyles.stat.copyWith(color: AppColors.accentDark),
          ),
          const SizedBox(height: 20),
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: AppColors.successLight,
              borderRadius: BorderRadius.circular(8),
            ),
            child: const Row(
              children: [
                Icon(Icons.shield_outlined, color: AppColors.successDark, size: 20),
                SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'Protected by SWAPEX Escrow & Bill of Sale Guarantee',
                    style: TextStyle(color: AppColors.successDark, fontSize: 12, fontWeight: FontWeight.bold),
                  ),
                ),
              ],
            ),
          ),
          const SizedBox(height: 24),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton.icon(
              onPressed: () {},
              icon: const Icon(Icons.attach_money),
              label: const Text('Make Cash Offer'),
              style: ElevatedButton.styleFrom(padding: const EdgeInsets.symmetric(vertical: 16)),
            ),
          ),
          const SizedBox(height: 12),
          SizedBox(
            width: double.infinity,
            child: OutlinedButton.icon(
              onPressed: () {},
              icon: const Icon(Icons.chat_outlined),
              label: const Text('Chat with Seller'),
              style: OutlinedButton.styleFrom(padding: const EdgeInsets.symmetric(vertical: 16)),
            ),
          ),
        ],
      ),
    );
  }
}
