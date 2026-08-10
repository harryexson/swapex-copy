import 'package:flutter/material.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';

class InspectionReportDialog extends StatelessWidget {
  final String vehicleName;
  const InspectionReportDialog({super.key, required this.vehicleName});

  @override
  Widget build(BuildContext context) {
    return Dialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(20)),
      child: Container(
        padding: const EdgeInsets.all(28),
        constraints: const BoxConstraints(maxWidth: 750, maxHeight: 800),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('50-Point Certified Inspection', style: AppTextStyles.headlineSmall),
                    Text(vehicleName, style: AppTextStyles.bodySmall.copyWith(color: AppColors.textTertiary)),
                  ],
                ),
                IconButton(
                  icon: const Icon(Icons.close),
                  onPressed: () => Navigator.pop(context),
                ),
              ],
            ),
            const Divider(height: 24),

            Expanded(
              child: ListView(
                children: const [
                  _InspectionSection(
                    title: '1. Engine & Powertrain',
                    items: [
                      _Check('Engine idle & oil level/quality', true),
                      _Check('Transmission shifting & clutch response', true),
                      _Check('Cooling system & radiator condition', true),
                      _Check('Exhaust emission & manifold integrity', true),
                    ],
                  ),
                  SizedBox(height: 16),
                  _InspectionSection(
                    title: '2. Brakes, Suspension & Steering',
                    items: [
                      _Check('Front/Rear brake pad thickness (>6mm)', true),
                      _Check('Rotor surface condition & ABS sensors', true),
                      _Check('Shock absorbers & strut assembly', true),
                      _Check('Power steering rack & alignment', true),
                    ],
                  ),
                  SizedBox(height: 16),
                  _InspectionSection(
                    title: '3. Electrical & Interior Diagnostics',
                    items: [
                      _Check('OBD-II ECU computer scan (0 diagnostic trouble codes)', true),
                      _Check('Battery health & charging alternator output', true),
                      _Check('Climate control heating / A/C freon pressure', true),
                      _Check('Infotainment, backup cameras & radar sensors', true),
                    ],
                  ),
                  SizedBox(height: 16),
                  _InspectionSection(
                    title: '4. Exterior Body & Paint Depth',
                    items: [
                      _Check('Factory paint depth (microns) verified on all panels', true),
                      _Check('Frame & subframe structural integrity check', true),
                      _Check('Glass, windshield & weather stripping', true),
                      _Check('Tire tread depth (>7/32" remaining)', true),
                    ],
                  ),
                ],
              ),
            ),
            const SizedBox(height: 20),

            SizedBox(
              width: double.infinity,
              child: ElevatedButton(
                onPressed: () => Navigator.pop(context),
                child: const Text('Close Report'),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _InspectionSection extends StatelessWidget {
  final String title;
  final List<_Check> items;

  const _InspectionSection({required this.title, required this.items});

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(title, style: AppTextStyles.titleSmall.copyWith(color: AppColors.primary)),
        const SizedBox(height: 8),
        ...items.map((it) => Padding(
              padding: const EdgeInsets.symmetric(vertical: 4),
              child: Row(
                children: [
                  const Icon(Icons.check_circle, color: AppColors.success, size: 16),
                  const SizedBox(width: 8),
                  Expanded(child: Text(it.name, style: AppTextStyles.bodySmall)),
                ],
              ),
            )),
      ],
    );
  }
}

class _Check {
  final String name;
  final bool passed;
  const _Check(this.name, this.passed);
}
