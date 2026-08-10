import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/theme/responsive.dart';
import '../../core/providers/app_providers.dart';
import '../../core/widgets/shared_widgets.dart';

class AdminVehiclesScreen extends ConsumerWidget {
  const AdminVehiclesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final vehiclesAsync = ref.watch(allVehiclesProvider);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Admin — Vehicle Verification Queue'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => context.go('/admin'),
        ),
      ),
      body: vehiclesAsync.when(
        loading: () => const Center(child: CircularProgressIndicator()),
        error: (e, __) => Center(child: Text('Error: $e')),
        data: (vehicles) {
          return SingleChildScrollView(
            padding: Responsive.pagePadding(context),
            child: Center(
              child: ConstrainedBox(
                constraints: const BoxConstraints(maxWidth: 1100),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('Vehicle Verification & Audit Queue', style: AppTextStyles.headlineMedium),
                    const SizedBox(height: 4),
                    Text('Inspect submitted VIN histories, titles, and activate listings.', style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary)),
                    const SizedBox(height: 24),

                    ElevatedCard(
                      padding: const EdgeInsets.all(16),
                      child: ListView.separated(
                        shrinkWrap: true,
                        physics: const NeverScrollableScrollPhysics(),
                        itemCount: vehicles.length,
                        separatorBuilder: (_, __) => const Divider(height: 1),
                        itemBuilder: (context, index) {
                          final v = vehicles[index];
                          return ListTile(
                            contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                            leading: Container(
                              width: 50,
                              height: 50,
                              decoration: BoxDecoration(
                                color: AppColors.surfaceVariant,
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: const Icon(Icons.directions_car, color: AppColors.textSecondary),
                            ),
                            title: Text(v.displayName, style: AppTextStyles.titleSmall),
                            subtitle: Text('VIN: ${v.vin ?? 'Pending'} • Owner: ${v.createdBy}', style: AppTextStyles.bodySmall.copyWith(color: AppColors.textTertiary)),
                            trailing: Row(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                if (v.carfaxVerified)
                                  const StatusBadge(label: 'VERIFIED', backgroundColor: AppColors.successLight, textColor: AppColors.successDark)
                                else
                                  const StatusBadge(label: 'NEEDS AUDIT', backgroundColor: AppColors.warningLight, textColor: AppColors.accentDark),
                                const SizedBox(width: 8),
                                ElevatedButton(
                                  onPressed: () {
                                    ScaffoldMessenger.of(context).showSnackBar(
                                      SnackBar(content: Text('Listing ${v.displayName} marked verified!')),
                                    );
                                  },
                                  style: ElevatedButton.styleFrom(backgroundColor: AppColors.success, padding: const EdgeInsets.symmetric(horizontal: 14)),
                                  child: const Text('Approve'),
                                ),
                              ],
                            ),
                          );
                        },
                      ),
                    ),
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
