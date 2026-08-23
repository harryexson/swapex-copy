import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/theme/responsive.dart';
import '../../core/providers/app_providers.dart';
import '../../core/services/auth_service.dart';
import '../../core/widgets/shared_widgets.dart';

class VehicleDetailsScreen extends ConsumerWidget {
  final String vehicleId;
  const VehicleDetailsScreen({super.key, required this.vehicleId});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final vehicleAsync = ref.watch(vehicleByIdProvider(vehicleId));
    final user = ref.watch(currentUserProvider).valueOrNull;
    final isDesktop = Responsive.isDesktop(context);

    return vehicleAsync.when(
      loading: () => const Scaffold(body: Center(child: CircularProgressIndicator())),
      error: (e, _) => Scaffold(body: Center(child: Text('Error: $e'))),
      data: (vehicle) {
        if (vehicle == null) {
          return Scaffold(body: const Center(child: EmptyState(icon: Icons.error_outline, title: 'Vehicle not found')));
        }

        final isOwner = user?.email == vehicle.createdBy;
        final allPhotos = vehicle.photos?.allPhotos ?? [];

        return SingleChildScrollView(
          padding: Responsive.pagePadding(context),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 1280),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  // Back button
                  TextButton.icon(
                    onPressed: () => context.go('/browse'),
                    icon: const Icon(Icons.arrow_back, size: 18),
                    label: const Text('Back to Browse'),
                  ),
                  const SizedBox(height: 16),

                  isDesktop
                      ? Row(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Expanded(flex: 2, child: _VehicleContent(vehicle: vehicle, allPhotos: allPhotos)),
                            const SizedBox(width: 24),
                            SizedBox(width: 360, child: _ActionPanel(vehicle: vehicle, isOwner: isOwner, user: user)),
                          ],
                        )
                      : Column(
                          children: [
                            _VehicleContent(vehicle: vehicle, allPhotos: allPhotos),
                            const SizedBox(height: 20),
                            _ActionPanel(vehicle: vehicle, isOwner: isOwner, user: user),
                          ],
                        ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}

class _VehicleContent extends StatelessWidget {
  final dynamic vehicle;
  final List<String> allPhotos;
  const _VehicleContent({required this.vehicle, required this.allPhotos});

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.05), blurRadius: 20, offset: const Offset(0, 4))],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Hero Image
          ClipRRect(
            borderRadius: const BorderRadius.vertical(top: Radius.circular(16)),
            child: Stack(
              children: [
                CachedNetworkImage(
                  imageUrl: vehicle.primaryPhotoUrl,
                  width: double.infinity,
                  height: 380,
                  fit: BoxFit.cover,
                  placeholder: (_, _) => Container(height: 380, color: AppColors.surfaceVariant),
                ),
                if (vehicle.carfaxVerified)
                  Positioned(
                    top: 16, right: 16,
                    child: Container(
                      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                      decoration: BoxDecoration(color: AppColors.success, borderRadius: BorderRadius.circular(10)),
                      child: const Row(
                        children: [
                          Icon(Icons.verified, size: 18, color: Colors.white),
                          SizedBox(width: 6),
                          Text('Carfax Verified', style: TextStyle(color: Colors.white, fontSize: 14, fontWeight: FontWeight.w700)),
                        ],
                      ),
                    ),
                  ),
              ],
            ),
          ),

          // Photo thumbnails
          if (allPhotos.length > 1)
            SizedBox(
              height: 80,
              child: ListView.builder(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.all(12),
                itemCount: allPhotos.length,
                itemBuilder: (_, i) => Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ClipRRect(
                    borderRadius: BorderRadius.circular(8),
                    child: CachedNetworkImage(imageUrl: allPhotos[i], width: 80, height: 56, fit: BoxFit.cover),
                  ),
                ),
              ),
            ),

          // Vehicle Info
          Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(vehicle.displayName, style: AppTextStyles.headlineLarge.copyWith(color: AppColors.textPrimary)),
                const SizedBox(height: 20),

                // Specs Grid
                Wrap(
                  spacing: 32,
                  runSpacing: 16,
                  children: [
                    _DetailSpec(icon: Icons.speed, label: 'Mileage', value: '${vehicle.mileage?.toStringAsFixed(0) ?? 'N/A'} mi'),
                    _DetailSpec(icon: Icons.local_gas_station, label: 'Fuel Type', value: vehicle.fuelType ?? 'N/A'),
                    _DetailSpec(icon: Icons.settings, label: 'Transmission', value: vehicle.transmission ?? 'N/A'),
                    _DetailSpec(icon: Icons.location_on_outlined, label: 'Location', value: vehicle.locationDisplay),
                  ],
                ),
                const SizedBox(height: 24),
                const Divider(),
                const SizedBox(height: 24),

                // Description
                Text('Description', style: AppTextStyles.titleSmall.copyWith(color: AppColors.textPrimary)),
                const SizedBox(height: 8),
                Text(vehicle.description ?? 'No description provided.', style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary, height: 1.6)),
                const SizedBox(height: 24),

                // Details table
                Text('Details', style: AppTextStyles.titleSmall.copyWith(color: AppColors.textPrimary)),
                const SizedBox(height: 12),
                _DetailRow(label: 'VIN', value: vehicle.vin ?? 'N/A'),
                _DetailRow(label: 'Color', value: vehicle.color ?? 'N/A'),
                _DetailRow(label: 'Body Type', value: vehicle.bodyType ?? 'N/A'),
                _DetailRow(label: 'Condition', value: vehicle.condition ?? 'N/A'),
                _DetailRow(label: 'Drivetrain', value: vehicle.drivetrain ?? 'N/A'),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _DetailSpec extends StatelessWidget {
  final IconData icon;
  final String label;
  final String value;
  const _DetailSpec({required this.icon, required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Icon(icon, size: 18, color: AppColors.textTertiary),
            const SizedBox(width: 6),
            Text(label, style: AppTextStyles.labelSmall.copyWith(color: AppColors.textTertiary)),
          ],
        ),
        const SizedBox(height: 4),
        Text(value, style: AppTextStyles.titleSmall.copyWith(color: AppColors.textPrimary)),
      ],
    );
  }
}

class _DetailRow extends StatelessWidget {
  final String label;
  final String value;
  const _DetailRow({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 10),
      decoration: const BoxDecoration(border: Border(bottom: BorderSide(color: AppColors.divider))),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: AppTextStyles.bodySmall.copyWith(color: AppColors.textSecondary)),
          Text(value, style: AppTextStyles.bodySmall.copyWith(color: AppColors.textPrimary, fontWeight: FontWeight.w600)),
        ],
      ),
    );
  }
}

class _ActionPanel extends StatelessWidget {
  final dynamic vehicle;
  final bool isOwner;
  final dynamic user;
  const _ActionPanel({required this.vehicle, required this.isOwner, this.user});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(24),
      decoration: BoxDecoration(
        color: AppColors.surface,
        borderRadius: BorderRadius.circular(16),
        boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.05), blurRadius: 20, offset: const Offset(0, 4))],
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (vehicle.estimatedValue != null && vehicle.estimatedValue > 0) ...[
            Text('Estimated Value', style: AppTextStyles.labelMedium.copyWith(color: AppColors.textTertiary)),
            const SizedBox(height: 4),
            Text('\$${vehicle.estimatedValue.toStringAsFixed(0)}', style: AppTextStyles.headlineMedium.copyWith(color: AppColors.accent)),
            const SizedBox(height: 20),
          ],
          if (!isOwner) ...[
            Text('Interested in a Swap?', style: AppTextStyles.titleSmall.copyWith(color: AppColors.textPrimary)),
            const SizedBox(height: 8),
            Text('Make an offer by selecting one of your listed vehicles.', style: AppTextStyles.bodySmall.copyWith(color: AppColors.textSecondary)),
            const SizedBox(height: 20),
            SizedBox(
              width: double.infinity, height: 52,
              child: ElevatedButton.icon(
                onPressed: () {},
                icon: const Icon(Icons.send, size: 18),
                label: const Text('Make an Offer'),
              ),
            ),
            const SizedBox(height: 12),
            SizedBox(
              width: double.infinity, height: 52,
              child: OutlinedButton.icon(
                onPressed: () {},
                icon: const Icon(Icons.chat_bubble_outline, size: 18),
                label: const Text('Message Owner'),
              ),
            ),
          ] else ...[
            Text('Your Vehicle', style: AppTextStyles.titleSmall.copyWith(color: AppColors.textPrimary)),
            const SizedBox(height: 8),
            Text('This is your listing. Add an inspection report to build trust.', style: AppTextStyles.bodySmall.copyWith(color: AppColors.textSecondary)),
            const SizedBox(height: 20),
            SizedBox(
              width: double.infinity, height: 52,
              child: FilledButton.icon(
                onPressed: () {},
                icon: const Icon(Icons.description_outlined, size: 18),
                label: const Text('Add Inspection Report'),
                style: FilledButton.styleFrom(backgroundColor: AppColors.info),
              ),
            ),
          ],
        ],
      ),
    );
  }
}
