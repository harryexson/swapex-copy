import 'dart:math';
import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import '../../core/theme/app_colors.dart';
import '../../core/theme/app_text_styles.dart';
import '../../core/theme/responsive.dart';
import '../../core/widgets/shared_widgets.dart';

class FinancingToolsScreen extends ConsumerStatefulWidget {
  const FinancingToolsScreen({super.key});

  @override
  ConsumerState<FinancingToolsScreen> createState() => _FinancingToolsScreenState();
}

class _FinancingToolsScreenState extends ConsumerState<FinancingToolsScreen> {
  double _vehiclePrice = 35000;
  double _downPayment = 5000;
  double _tradeInValue = 12000;
  double _interestRate = 5.9; // %
  int _loanTermMonths = 60;

  double get _loanAmount => max(0, _vehiclePrice - _downPayment - _tradeInValue);

  double get _monthlyPayment {
    if (_loanAmount <= 0) return 0;
    final monthlyRate = (_interestRate / 100) / 12;
    if (monthlyRate == 0) return _loanAmount / _loanTermMonths;
    final payment = _loanAmount *
        (monthlyRate * pow(1 + monthlyRate, _loanTermMonths)) /
        (pow(1 + monthlyRate, _loanTermMonths) - 1);
    return payment;
  }

  double get _totalInterest => (_monthlyPayment * _loanTermMonths) - _loanAmount;

  @override
  Widget build(BuildContext context) {
    final isDesktop = Responsive.isDesktop(context);

    return Scaffold(
      appBar: AppBar(
        title: const Text('Financing & Auto Loan Calculator'),
      ),
      body: SingleChildScrollView(
        padding: Responsive.pagePadding(context),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 1100),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Vehicle Financing Tools', style: AppTextStyles.headlineMedium),
                const SizedBox(height: 4),
                Text('Estimate monthly payments when trading or purchasing with cash differences.', style: AppTextStyles.bodyMedium.copyWith(color: AppColors.textSecondary)),
                const SizedBox(height: 32),

                isDesktop
                    ? Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Expanded(flex: 3, child: _buildCalculatorInputs()),
                          const SizedBox(width: 24),
                          Expanded(flex: 2, child: _buildResultsSummaryCard()),
                        ],
                      )
                    : Column(
                        children: [
                          _buildCalculatorInputs(),
                          const SizedBox(height: 24),
                          _buildResultsSummaryCard(),
                        ],
                      ),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildCalculatorInputs() {
    return ElevatedCard(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Loan Parameters', style: AppTextStyles.titleMedium),
          const Divider(height: 24),

          // Vehicle Price
          _SliderField(
            label: 'Target Vehicle Price',
            value: _vehiclePrice,
            min: 5000,
            max: 150000,
            step: 500,
            prefix: '\$',
            onChanged: (v) => setState(() => _vehiclePrice = v),
          ),
          const SizedBox(height: 16),

          // Trade-in vehicle value
          _SliderField(
            label: 'Trade-In / Swap Vehicle Value',
            value: _tradeInValue,
            min: 0,
            max: 100000,
            step: 500,
            prefix: '\$',
            onChanged: (v) => setState(() => _tradeInValue = v),
          ),
          const SizedBox(height: 16),

          // Down payment
          _SliderField(
            label: 'Cash Down Payment',
            value: _downPayment,
            min: 0,
            max: 50000,
            step: 500,
            prefix: '\$',
            onChanged: (v) => setState(() => _downPayment = v),
          ),
          const SizedBox(height: 16),

          // Interest Rate
          _SliderField(
            label: 'Estimated Interest Rate (APR)',
            value: _interestRate,
            min: 1.0,
            max: 20.0,
            step: 0.1,
            suffix: '%',
            onChanged: (v) => setState(() => _interestRate = v),
          ),
          const SizedBox(height: 20),

          // Loan Term Pills
          Text('Loan Term (Months)', style: AppTextStyles.labelMedium),
          const SizedBox(height: 8),
          Wrap(
            spacing: 12,
            children: [36, 48, 60, 72, 84].map((term) {
              final isSelected = _loanTermMonths == term;
              return ChoiceChip(
                label: Text('$term Mo'),
                selected: isSelected,
                selectedColor: AppColors.accentSurface,
                onSelected: (selected) {
                  if (selected) setState(() => _loanTermMonths = term);
                },
              );
            }).toList(),
          ),
        ],
      ),
    );
  }

  Widget _buildResultsSummaryCard() {
    return ElevatedCard(
      padding: const EdgeInsets.all(28),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text('Estimated Monthly Payment', style: AppTextStyles.bodySmall.copyWith(color: AppColors.textTertiary)),
          const SizedBox(height: 4),
          Text(
            '\$${_monthlyPayment.toStringAsFixed(0)}/mo',
            style: AppTextStyles.stat.copyWith(color: AppColors.accentDark, fontSize: 36),
          ),
          const SizedBox(height: 24),
          const Divider(),
          const SizedBox(height: 16),

          _SummaryItem(label: 'Total Loan Amount', value: '\$${_loanAmount.toStringAsFixed(0)}'),
          _SummaryItem(label: 'Total Interest Paid', value: '\$${max(0, _totalInterest).toStringAsFixed(0)}'),
          _SummaryItem(label: 'Total Cost of Vehicle', value: '\$${(_loanAmount + max(0, _totalInterest) + _downPayment + _tradeInValue).toStringAsFixed(0)}'),
          const SizedBox(height: 24),

          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: AppColors.infoLight,
              borderRadius: BorderRadius.circular(8),
            ),
            child: Row(
              children: [
                const Icon(Icons.info_outline, color: AppColors.info, size: 20),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    'Trading your car on SWAPEX reduces loan principal by \$${_tradeInValue.toStringAsFixed(0)} and saves tax in most states.',
                    style: AppTextStyles.labelSmall.copyWith(color: AppColors.info),
                  ),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _SliderField extends StatelessWidget {
  final String label;
  final double value;
  final double min;
  final double max;
  final double step;
  final String prefix;
  final String suffix;
  final ValueChanged<double> onChanged;

  const _SliderField({
    required this.label,
    required this.value,
    required this.min,
    required this.max,
    required this.step,
    this.prefix = '',
    this.suffix = '',
    required this.onChanged,
  });

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(label, style: AppTextStyles.bodySmall),
            Text(
              '$prefix${suffix.isEmpty ? value.toStringAsFixed(0) : value.toStringAsFixed(1)}$suffix',
              style: AppTextStyles.titleSmall.copyWith(color: AppColors.textPrimary, fontWeight: FontWeight.bold),
            ),
          ],
        ),
        Slider(
          value: value.clamp(min, max),
          min: min,
          max: max,
          divisions: ((max - min) / step).round(),
          activeColor: AppColors.accent,
          onChanged: onChanged,
        ),
      ],
    );
  }
}

class _SummaryItem extends StatelessWidget {
  final String label;
  final String value;

  const _SummaryItem({required this.label, required this.value});

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(label, style: AppTextStyles.bodySmall.copyWith(color: AppColors.textSecondary)),
          Text(value, style: AppTextStyles.titleSmall.copyWith(fontSize: 15)),
        ],
      ),
    );
  }
}
