import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:cached_network_image/cached_network_image.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/theme/responsive.dart';
import '../../core/models/vehicle_model.dart';
import '../../core/providers/app_providers.dart';
import '../../core/widgets/shared_widgets.dart';

class CompareVehiclesScreen extends ConsumerStatefulWidget {
  const CompareVehiclesScreen({super.key});

  @override
  ConsumerState<CompareVehiclesScreen> createState() => _CompareVehiclesScreenState();
}

class _CompareVehiclesScreenState extends ConsumerState<CompareVehiclesScreen> {
  Vehicle? _vehicle1;
  Vehicle? _vehicle2;

  @override
  Widget build(BuildContext context) {
    final vehiclesAsync = ref.watch(allVehiclesProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Compare Vehicles'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => context.pop(),
        ),
      ),
      body: vehiclesAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, _) => Center(child: Text('Error: $e')),
        data: (vehicles) {
          if (vehicles.length < 2) {
            return const EmptyState(
              icon: Icons.compare_arrows_rounded,
              title: 'Not enough vehicles to compare',
              subtitle: 'At least 2 vehicles must be available in the marketplace or exchange.',
            );
          }

          _vehicle1 ??= vehicles.first;
          _vehicle2 ??= vehicles.length > 1 ? vehicles[1] : null;

          return SingleChildScrollView(
            padding: Responsive.pagePadding(context),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 1100),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Side-by-Side Vehicle Comparison', style: AppTextStyles.headlineMedium),
                    const SizedBox(height: 4),
                    Text('Analyze specs, value differences, and condition before making a swap offer.', style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary)),
                    const SizedBox(height: 24),

                    // Selector Dropdowns
                    Row(
                      children: [
                        Expanded(
                          child: DropdownButtonFormField<Vehicle>(
                            initialValue: _vehicle1,
                            decoration: const InputDecoration(labelText: 'First Vehicle'),
                            items: vehicles.map((v) => DropdownMenuItem(value: v, child: Text(v.displayName, overflow: TextOverflow.ellipsis))).toList(),
                            onChanged: (v) => setState(() => _vehicle1 = v),
                          ),
                        ),
                        const SizedBox(width: 16),
                        Container(
                          padding: const EdgeInsets.all(8),
                          decoration: const BoxDecoration(color: AppColors.accentSurface, shape: BoxShape.circle),
                          child: const Icon(Icons.compare_arrows, color: AppColors.accentDark),
                        ),
                        const SizedBox(width: 16),
                        Expanded(
                          child: DropdownButtonFormField<Vehicle>(
                            initialValue: _vehicle2,
                            decoration: const InputDecoration(labelText: 'Second Vehicle'),
                            items: vehicles.map((v) => DropdownMenuItem(value: v, child: Text(v.displayName, overflow: TextOverflow.ellipsis))).toList(),
                            onChanged: (v) => setState(() => _vehicle2 = v),
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 32),

                    if (_vehicle1 != null && _vehicle2 != null) ...[
                      // Images & Titles Comparison
                      Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Expanded(child: _VehicleHeaderCard(vehicle: _vehicle1!)),
                          const SizedBox(width: 16),
                          Expanded(child: _VehicleHeaderCard(vehicle: _vehicle2!)),
                        ],
                      ),
                      const SizedBox(height: 24),

                      // Metrics Table
                      ElevatedCard(
                        padding: const EdgeInsets.all(20),
                        child: Column(
                          children: [
                            _ComparisonRow(label: 'Estimated Value', val1: '\$${_vehicle1!.estimatedValue?.toStringAsFixed(0) ?? 'N/A'}', val2: '\$${_vehicle2!.estimatedValue?.toStringAsFixed(0) ?? 'N/A'}', isHighlight: true),
                            _ComparisonRow(label: 'Year', val1: '${_vehicle1!.year ?? 'N/A'}', val2: '${_vehicle2!.year ?? 'N/A'}'),
                            _ComparisonRow(label: 'Mileage', val1: '${_vehicle1!.mileage?.toStringAsFixed(0) ?? 'N/A'} mi', val2: '${_vehicle2!.mileage?.toStringAsFixed(0) ?? 'N/A'} mi'),
                            _ComparisonRow(label: 'Transmission', val1: _vehicle1!.transmission ?? 'N/A', val2: _vehicle2!.transmission ?? 'N/A'),
                            _ComparisonRow(label: 'Fuel Type', val1: _vehicle1!.fuelType ?? 'N/A', val2: _vehicle2!.fuelType ?? 'N/A'),
                            _ComparisonRow(label: 'Body Type', val1: _vehicle1!.bodyType ?? 'N/A', val2: _vehicle2!.bodyType ?? 'N/A'),
                            _ComparisonRow(label: 'Condition', val1: _vehicle1!.condition ?? 'N/A', val2: _vehicle2!.condition ?? 'N/A'),
                            _ComparisonRow(label: 'Carfax Verified', val1: _vehicle1!.carfaxVerified ? 'Yes (Verified)' : 'No', val2: _vehicle2!.carfaxVerified ? 'Yes (Verified)' : 'No'),
                            _ComparisonRow(label: 'Location', val1: _vehicle1!.locationDisplay, val2: _vehicle2!.locationDisplay),
                          ],
                        ),
                      ),
                    ],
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

class _VehicleHeaderCard extends StatelessWidget {
  final Vehicle vehicle;
  const _VehicleHeaderCard({required this.vehicle});

  @override
  Widget build(BuildContext context) {
    return ElevatedCard(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(12),
            child: CachedNetworkImage(
              imageUrl: vehicle.primaryPhotoUrl,
              height: 160,
              width: double.infinity,
              fit: BoxFit.cover,
            ),
          ),
          const SizedBox(height: 12),
          Text(vehicle.displayName, style: AppTextStyles.titleSmall),
          const SizedBox(height: 4),
          Text(
            '\$${vehicle.estimatedValue?.toStringAsFixed(0) ?? 'N/A'}',
            style: AppTextStyles.price.copyWith(color: AppColors.accentDark),
          ),
        ],
      ),
    );
  }
}

class _ComparisonRow extends StatelessWidget {
  final String label;
  final String val1;
  final String val2;
  final bool isHighlight;

  const _ComparisonRow({
    required this.label,
    required this.val1,
    required this.val2,
    this.isHighlight = false,
  });

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(vertical: 12, horizontal: 8),
      decoration: const BoxDecoration(
        border: Border(bottom: BorderSide(color: AppColors.divider)),
      ),
      child: Row(
        children: [
          Expanded(
            flex: 2,
            child: Text(
              label,
              style: AppTextStyles.labelMedium.copyWith(
                color: isHighlight ? AppColors.accentDark : AppColors.textSecondary,
                fontWeight: isHighlight ? FontWeight.bold : FontWeight.w500,
              ),
            ),
          ),
          Expanded(
            flex: 3,
            child: Text(
              val1,
              style: AppTextStyles.bodySmall.copyWith(
                fontWeight: isHighlight ? FontWeight.bold : FontWeight.w600,
                color: isHighlight ? AppColors.primary : AppColors.textPrimary,
              ),
            ),
          ),
          Expanded(
            flex: 3,
            child: Text(
              val2,
              style: AppTextStyles.bodySmall.copyWith(
                fontWeight: isHighlight ? FontWeight.bold : FontWeight.w600,
                color: isHighlight ? AppColors.primary : AppColors.textPrimary,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
