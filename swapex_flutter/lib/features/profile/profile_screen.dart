import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/theme/responsive.dart';
import '../../core/services/auth_service.dart';
import '../../core/widgets/shared_widgets.dart';

class ProfileScreen extends ConsumerStatefulWidget {
  const ProfileScreen({super.key});

  @override
  ConsumerState<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends ConsumerState<ProfileScreen> {
  final _nameController = TextEditingController();
  final _phoneController = TextEditingController();
  final _targetVehicleController = TextEditingController();
  bool _isEditing = false;

  @override
  void dispose() {
    _nameController.dispose();
    _phoneController.dispose();
    _targetVehicleController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final userAsync = ref.watch(currentUserProvider);

    return userAsync.when(
      loading: () => const Center(child: CircularProgressIndicator()),
      error: (e, __) => Center(child: Text('Error loading profile: $e')),
      data: (user) {
        if (user == null) return const SizedBox.shrink();

        if (!_isEditing) {
          _nameController.text = user.fullName;
          _phoneController.text = user.phone ?? '';
          _targetVehicleController.text = user.wishlist?['target_vehicle'] ?? '';
        }

        return SingleChildScrollView(
          padding: Responsive.pagePadding(context),
          child: Center(
            child: ConstrainedBox(
              constraints: const BoxConstraints(maxWidth: 800),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text('My Profile', style: AppTextStyles.headlineLarge.copyWith(color: AppColors.textPrimary)),
                  const SizedBox(height: 4),
                  Text('Manage your personal info and swap preferences', style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary)),
                  const SizedBox(height: 32),

                  // Header Card with Avatar
                  ElevatedCard(
                    padding: const EdgeInsets.all(24),
                    child: Row(
                      children: [
                        CircleAvatar(
                          radius: 36,
                          backgroundColor: AppColors.accent,
                          child: Text(
                            user.initials,
                            style: const TextStyle(fontSize: 24, fontWeight: FontWeight.bold, color: Colors.white),
                          ),
                        ),
                        const SizedBox(width: 20),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Text(user.fullName, style: AppTextStyles.titleMedium),
                              const SizedBox(height: 4),
                              Text(user.email, style: AppTextStyles.bodySmall.copyWith(color: AppColors.textTertiary)),
                              const SizedBox(height: 8),
                              Row(
                                children: [
                                  StatusBadge.fromStatus(user.membershipStatus ?? 'trial'),
                                  const SizedBox(width: 8),
                                  if (user.role == 'admin')
                                    const StatusBadge(label: 'ADMIN', backgroundColor: AppColors.primaryLight, textColor: Colors.white),
                                ],
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),

                  // Account Details
                  ElevatedCard(
                    padding: const EdgeInsets.all(24),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          mainAxisAlignment: MainAxisAlignment.spaceBetween,
                          children: [
                            Text('Personal Information', style: AppTextStyles.titleSmall),
                            IconButton(
                              icon: Icon(_isEditing ? Icons.check : Icons.edit, color: AppColors.accent),
                              onPressed: () {
                                setState(() {
                                  _isEditing = !_isEditing;
                                });
                              },
                            ),
                          ],
                        ),
                        const Divider(height: 24),
                        TextField(
                          controller: _nameController,
                          enabled: _isEditing,
                          decoration: const InputDecoration(
                            labelText: 'Full Name',
                            prefixIcon: Icon(Icons.person_outline),
                          ),
                        ),
                        const SizedBox(height: 16),
                        TextField(
                          controller: _phoneController,
                          enabled: _isEditing,
                          decoration: const InputDecoration(
                            labelText: 'Phone Number',
                            prefixIcon: Icon(Icons.phone_outlined),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 24),

                  // Wishlist & Matching Preferences
                  ElevatedCard(
                    padding: const EdgeInsets.all(24),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Swap Wishlist & AI Preferences', style: AppTextStyles.titleSmall),
                        const SizedBox(height: 8),
                        Text(
                          'Tell our AI matching algorithm what car models you are looking to swap for.',
                          style: AppTextStyles.bodySmall.copyWith(color: AppColors.textSecondary),
                        ),
                        const Divider(height: 24),
                        TextField(
                          controller: _targetVehicleController,
                          enabled: _isEditing,
                          decoration: const InputDecoration(
                            labelText: 'Target Vehicles (e.g., Porsche 911, Audi RS6, BMW M3)',
                            prefixIcon: Icon(Icons.auto_awesome_outlined),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 32),

                  // Sign out button
                  SizedBox(
                    width: double.infinity,
                    child: OutlinedButton.icon(
                      onPressed: () => ref.read(authServiceProvider).signOut(),
                      icon: const Icon(Icons.logout, color: AppColors.error),
                      label: const Text('Sign Out', style: TextStyle(color: AppColors.error)),
                      style: OutlinedButton.styleFrom(
                        side: const BorderSide(color: AppColors.errorLight),
                        padding: const EdgeInsets.symmetric(vertical: 16),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ).animate().fadeIn(duration: 300.ms);
      },
    );
  }
}
