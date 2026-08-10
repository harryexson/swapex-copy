import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/theme/responsive.dart';
import '../../core/widgets/shared_widgets.dart';

class AdminUsersScreen extends ConsumerStatefulWidget {
  const AdminUsersScreen({super.key});

  @override
  ConsumerState<AdminUsersScreen> createState() => _AdminUsersScreenState();
}

class _AdminUsersScreenState extends ConsumerState<AdminUsersScreen> {
  final List<Map<String, dynamic>> _users = [
    {'name': 'Alex Johnson', 'email': 'alex.j@example.com', 'role': 'user', 'membership': 'active', 'vehicles': 3, 'status': 'verified'},
    {'name': 'Marcus Sterling', 'email': 'marcus.s@luxury.com', 'role': 'user', 'membership': 'active', 'vehicles': 7, 'status': 'verified'},
    {'name': 'Elena Rostova', 'email': 'elena.r@motors.com', 'role': 'user', 'membership': 'trial', 'vehicles': 1, 'status': 'pending'},
    {'name': 'David Miller', 'email': 'd.miller@gmail.com', 'role': 'admin', 'membership': 'active', 'vehicles': 0, 'status': 'verified'},
  ];

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Admin — User Directory & Roles'),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => context.go('/admin'),
        ),
      ),
      body: SingleChildScrollView(
        padding: Responsive.pagePadding(context),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 1100),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('User Directory & Access Control', style: AppTextStyles.headlineMedium),
                const SizedBox(height: 4),
                Text('Inspect user roles, verification levels, and subscription statuses.', style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary)),
                const SizedBox(height: 24),

                ElevatedCard(
                  padding: const EdgeInsets.all(16),
                  child: ListView.separated(
                    shrinkWrap: true,
                    physics: const NeverScrollableScrollPhysics(),
                    itemCount: _users.length,
                    separatorBuilder: (_, __) => const Divider(height: 1),
                    itemBuilder: (context, index) {
                      final user = _users[index];
                      return ListTile(
                        contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                        leading: CircleAvatar(
                          backgroundColor: AppColors.primary,
                          child: Text(user['name'][0], style: const TextStyle(color: Colors.white)),
                        ),
                        title: Text(user['name'], style: AppTextStyles.titleSmall),
                        subtitle: Text('${user['email']} • ${user['vehicles']} vehicles listed', style: AppTextStyles.bodySmall.copyWith(color: AppColors.textTertiary)),
                        trailing: Row(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            StatusBadge.fromStatus(user['membership']),
                            const SizedBox(width: 8),
                            if (user['role'] == 'admin')
                              const StatusBadge(label: 'ADMIN', backgroundColor: AppColors.primaryLight, textColor: Colors.white),
                            PopupMenuButton(
                              itemBuilder: (_) => const [
                                PopupMenuItem(value: 'verify', child: Text('Verify Identity')),
                                PopupMenuItem(value: 'role', child: Text('Change Role')),
                                PopupMenuItem(value: 'ban', child: Text('Suspend Account')),
                              ],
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
      ),
    );
  }
}
