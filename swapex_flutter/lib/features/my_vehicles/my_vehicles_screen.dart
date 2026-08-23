import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_animate/flutter_animate.dart';
import 'package:cached_network_image/cached_network_image.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/theme/responsive.dart';
import '../../core/providers/app_providers.dart';
import '../../core/widgets/shared_widgets.dart';

class MyVehiclesScreen extends ConsumerWidget {
  const MyVehiclesScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final vehicles = ref.watch(myVehiclesProvider);
    final padding = Responsive.pagePadding(context);

    return vehicles.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (e, _) => Center(child: Text('Error: $e')),
      data: (vehicleList) {
        return Scaffold(
          floatingActionButton: FloatingActionButton.extended(
            onPressed: () => _showAddVehicleDialog(context),
            icon: const Icon(Icons.add),
            label: const Text('Add Vehicle'),
          ),
          body: vehicleList.isEmpty
              ? const EmptyState(
                  icon: Icons.directions_car_outlined,
                  title: 'No vehicles listed yet',
                  subtitle: 'Add your first vehicle to start swapping!',
                )
              : SingleChildScrollView(
                  padding: padding,
                  child: Center(
                    child: ConstrainedBox(
                      constraints: const BoxConstraints(maxWidth: 1280),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text('My Vehicles', style: AppTextStyles.headlineLarge.copyWith(color: AppColors.textPrimary)),
                          const SizedBox(height: 4),
                          Text('${vehicleList.length} vehicles listed', style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary)),
                          const SizedBox(height: 24),
                          ListView.separated(
                            shrinkWrap: true,
                            physics: const NeverScrollableScrollPhysics(),
                            itemCount: vehicleList.length,
                            separatorBuilder: (_, _) => const SizedBox(height: 12),
                            itemBuilder: (context, i) {
                              final vehicle = vehicleList[i];
                              return Container(
                                decoration: BoxDecoration(
                                  color: AppColors.surface,
                                  borderRadius: BorderRadius.circular(16),
                                  boxShadow: [BoxShadow(color: Colors.black.withValues(alpha: 0.04), blurRadius: 16, offset: const Offset(0, 4))],
                                ),
                                child: ListTile(
                                  contentPadding: const EdgeInsets.all(16),
                                  leading: ClipRRect(
                                    borderRadius: BorderRadius.circular(12),
                                    child: CachedNetworkImage(
                                      imageUrl: vehicle.primaryPhotoUrl,
                                      width: 80, height: 60, fit: BoxFit.cover,
                                      placeholder: (_, _) => Container(width: 80, height: 60, color: AppColors.surfaceVariant),
                                    ),
                                  ),
                                  title: Text(vehicle.displayName, style: AppTextStyles.titleSmall.copyWith(color: AppColors.textPrimary)),
                                  subtitle: Column(
                                    crossAxisAlignment: CrossAxisAlignment.start,
                                    children: [
                                      const SizedBox(height: 4),
                                      Text('${vehicle.mileage?.toStringAsFixed(0) ?? 'N/A'} mi • ${vehicle.transmission ?? 'N/A'}', style: AppTextStyles.bodySmall.copyWith(color: AppColors.textTertiary)),
                                      const SizedBox(height: 6),
                                      StatusBadge.fromStatus(vehicle.status),
                                    ],
                                  ),
                                  trailing: PopupMenuButton(
                                    itemBuilder: (_) => [
                                      const PopupMenuItem(value: 'edit', child: Text('Edit')),
                                      const PopupMenuItem(value: 'deactivate', child: Text('Deactivate')),
                                      const PopupMenuItem(value: 'delete', child: Text('Delete')),
                                    ],
                                  ),
                                ),
                              ).animate().fadeIn(duration: 300.ms, delay: (i * 50).ms);
                            },
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
        );
      },
    );
  }

  void _showAddVehicleDialog(BuildContext context) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (_) => DraggableScrollableSheet(
        initialChildSize: 0.9,
        maxChildSize: 0.95,
        expand: false,
        builder: (_, controller) => _AddVehicleForm(scrollController: controller),
      ),
    );
  }
}

class _AddVehicleForm extends StatefulWidget {
  final ScrollController scrollController;
  const _AddVehicleForm({required this.scrollController});

  @override
  State<_AddVehicleForm> createState() => _AddVehicleFormState();
}

class _AddVehicleFormState extends State<_AddVehicleForm> {
  final _formKey = GlobalKey<FormState>();
  final _makeController = TextEditingController();
  final _modelController = TextEditingController();
  final _yearController = TextEditingController();
  final _mileageController = TextEditingController();
  final _vinController = TextEditingController();
  final _descController = TextEditingController();
  String _bodyType = 'sedan';
  String _fuelType = 'gasoline';
  String _transmission = 'automatic';
  String _condition = 'good';

  @override
  void dispose() {
    _makeController.dispose();
    _modelController.dispose();
    _yearController.dispose();
    _mileageController.dispose();
    _vinController.dispose();
    _descController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return SingleChildScrollView(
      controller: widget.scrollController,
      padding: const EdgeInsets.all(24),
      child: Form(
        key: _formKey,
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Center(
              child: Container(
                width: 40, height: 4,
                decoration: BoxDecoration(color: AppColors.textTertiary, borderRadius: BorderRadius.circular(2)),
              ),
            ),
            const SizedBox(height: 20),
            Text('Add New Vehicle', style: AppTextStyles.headlineSmall.copyWith(color: AppColors.textPrimary)),
            const SizedBox(height: 24),
            Row(
              children: [
                Expanded(child: TextFormField(controller: _makeController, decoration: const InputDecoration(labelText: 'Make *'), validator: (v) => v?.isEmpty == true ? 'Required' : null)),
                const SizedBox(width: 12),
                Expanded(child: TextFormField(controller: _modelController, decoration: const InputDecoration(labelText: 'Model *'), validator: (v) => v?.isEmpty == true ? 'Required' : null)),
              ],
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(child: TextFormField(controller: _yearController, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Year *'), validator: (v) => v?.isEmpty == true ? 'Required' : null)),
                const SizedBox(width: 12),
                Expanded(child: TextFormField(controller: _mileageController, keyboardType: TextInputType.number, decoration: const InputDecoration(labelText: 'Mileage'))),
              ],
            ),
            const SizedBox(height: 16),
            TextFormField(controller: _vinController, decoration: const InputDecoration(labelText: 'VIN')),
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(
                  child: DropdownButtonFormField<String>(
                    initialValue: _bodyType,
                    decoration: const InputDecoration(labelText: 'Body Type'),
                    items: ['sedan', 'suv', 'coupe', 'hatchback', 'truck', 'van', 'convertible'].map((t) => DropdownMenuItem(value: t, child: Text(t[0].toUpperCase() + t.substring(1)))).toList(),
                    onChanged: (v) => setState(() => _bodyType = v!),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: DropdownButtonFormField<String>(
                    initialValue: _fuelType,
                    decoration: const InputDecoration(labelText: 'Fuel Type'),
                    items: ['gasoline', 'diesel', 'electric', 'hybrid'].map((t) => DropdownMenuItem(value: t, child: Text(t[0].toUpperCase() + t.substring(1)))).toList(),
                    onChanged: (v) => setState(() => _fuelType = v!),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            Row(
              children: [
                Expanded(
                  child: DropdownButtonFormField<String>(
                    initialValue: _transmission,
                    decoration: const InputDecoration(labelText: 'Transmission'),
                    items: ['automatic', 'manual'].map((t) => DropdownMenuItem(value: t, child: Text(t[0].toUpperCase() + t.substring(1)))).toList(),
                    onChanged: (v) => setState(() => _transmission = v!),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: DropdownButtonFormField<String>(
                    initialValue: _condition,
                    decoration: const InputDecoration(labelText: 'Condition'),
                    items: ['excellent', 'very_good', 'good', 'fair', 'poor'].map((t) => DropdownMenuItem(value: t, child: Text(t.replaceAll('_', ' ')))).toList(),
                    onChanged: (v) => setState(() => _condition = v!),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 16),
            TextFormField(
              controller: _descController,
              maxLines: 4,
              decoration: const InputDecoration(labelText: 'Description', alignLabelWithHint: true),
            ),
            const SizedBox(height: 32),
            SizedBox(
              width: double.infinity, height: 52,
              child: ElevatedButton(onPressed: () => Navigator.pop(context), child: const Text('Add Vehicle')),
            ),
            const SizedBox(height: 40),
          ],
        ),
      ),
    );
  }
}
