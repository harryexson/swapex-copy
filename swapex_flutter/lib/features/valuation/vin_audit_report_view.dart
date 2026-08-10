import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/widgets/shared_widgets.dart';

class VinAuditReportView extends StatelessWidget {
  final String vin;
  const VinAuditReportView({super.key, required this.vin});

  @override
  Widget build(BuildContext context) {
    return ElevatedCard(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Row(
                children: [
                  Container(
                    padding: const EdgeInsets.all(8),
                    decoration: BoxDecoration(
                      color: AppColors.successLight,
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: const Icon(Icons.verified_user_outlined, color: AppColors.successDark, size: 20),
                  ),
                  const SizedBox(width: 12),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('VinAudit History Verified', style: AppTextStyles.titleSmall),
                      Text('VIN: $vin', style: AppTextStyles.labelSmall.copyWith(color: AppColors.textTertiary)),
                    ],
                  ),
                ],
              ),
              const StatusBadge(
                label: 'CLEAN TITLE',
                backgroundColor: AppColors.successLight,
                textColor: AppColors.successDark,
              ),
            ],
          ),
          const Divider(height: 24),

          _VinItem(label: 'Title Brand Check', status: 'Clean Title (No salvage/junk/flood history)', isOk: true),
          _VinItem(label: 'Odometer Check', status: 'Accurate Mileage Record', isOk: true),
          _VinItem(label: 'Accident Record', status: '0 Accidents Reported', isOk: true),
          _VinItem(label: 'Open Recalls', status: '0 Active Safety Recalls', isOk: true),
          _VinItem(label: 'Theft / Lien Record', status: 'No Active Liens or Theft Records', isOk: true),
        ],
      ),
    );
  }
}

class _VinItem extends StatelessWidget {
  final String label;
  final String status;
  final bool isOk;

  const _VinItem({required this.label, required this.status, required this.isOk});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(
            isOk ? Icons.check_circle_outline : Icons.warning_amber_rounded,
            color: isOk ? AppColors.success : AppColors.warning,
            size: 18,
          ),
          const SizedBox(width: 10),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(label, style: AppTextStyles.bodySmall.copyWith(fontWeight: FontWeight.bold)),
                Text(status, style: AppTextStyles.labelSmall.copyWith(color: AppColors.textSecondary)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
