import 'package:flutter/material.dart';

class SortFilterSheet extends StatefulWidget {
  final String selectedBrand;
  final String selectedCondition;
  final RangeValues priceRange;
  final String sortBy;
  final String rating;
  final void Function(Map<String, dynamic> filters) onApply;

  const SortFilterSheet({
    super.key,
    this.selectedBrand = 'All',
    this.selectedCondition = 'All',
    this.priceRange = const RangeValues(80, 200),
    this.sortBy = 'Most Recent',
    this.rating = 'All',
    required this.onApply,
  });

  static Future<void> show(
    BuildContext context, {
    String selectedBrand = 'All',
    String selectedCondition = 'All',
    RangeValues priceRange = const RangeValues(80, 200),
    String sortBy = 'Most Recent',
    String rating = 'All',
    required void Function(Map<String, dynamic> filters) onApply,
  }) {
    return showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => SortFilterSheet(
        selectedBrand: selectedBrand,
        selectedCondition: selectedCondition,
        priceRange: priceRange,
        sortBy: sortBy,
        rating: rating,
        onApply: onApply,
      ),
    );
  }

  @override
  State<SortFilterSheet> createState() => _SortFilterSheetState();
}

class _SortFilterSheetState extends State<SortFilterSheet> {
  late String _brand;
  late String _condition;
  late RangeValues _priceRange;
  late String _sortBy;
  late String _rating;

  final List<String> _brands = ['All', 'BMW', 'Mercedes', 'Tesla', 'Porsche', 'Audi', 'Hyundai', 'Nissan'];
  final List<String> _conditions = ['All', 'New', 'Used'];
  final List<String> _sortOptions = ['Popular', 'Most Recent', 'Price High', 'Price Low'];
  final List<String> _ratings = ['All', '5', '4', '3'];
  final List<double> _histogramBars = [20, 35, 45, 80, 65, 95, 70, 50, 85, 40, 30, 20];

  @override
  void initState() {
    super.initState();
    _brand = widget.selectedBrand;
    _condition = widget.selectedCondition;
    _priceRange = widget.priceRange;
    _sortBy = widget.sortBy;
    _rating = widget.rating;
  }

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: const BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.vertical(top: Radius.circular(32)),
      ),
      padding: EdgeInsets.fromLTRB(24, 16, 24, MediaQuery.of(context).viewInsets.bottom + 24),
      child: SingleChildScrollView(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            // Handle
            Center(
              child: Container(
                width: 44,
                height: 4,
                decoration: BoxDecoration(
                  color: Colors.grey.shade300,
                  borderRadius: BorderRadius.circular(2),
                ),
              ),
            ),
            const SizedBox(height: 16),

            // Header Title
            const Center(
              child: Text(
                'Sort & Filter',
                style: TextStyle(fontSize: 18, fontWeight: FontWeight.w900, color: Color(0xFF0F172A)),
              ),
            ),
            const SizedBox(height: 24),

            // 1. Car Brands
            const Text('Car Brands', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: _brands.map((b) {
                final isSelected = _brand == b;
                return GestureDetector(
                  onTap: () => setState(() => _brand = b),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                    decoration: BoxDecoration(
                      color: isSelected ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(color: isSelected ? const Color(0xFF0F172A) : const Color(0xFFE2E8F0)),
                    ),
                    child: Text(
                      b,
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: isSelected ? Colors.white : const Color(0xFF334155),
                      ),
                    ),
                  ),
                );
              }).toList(),
            ),
            const SizedBox(height: 20),

            // 2. Car Condition
            const Text('Car Condition', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              children: _conditions.map((c) {
                final isSelected = _condition == c;
                return GestureDetector(
                  onTap: () => setState(() => _condition = c),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 20, vertical: 8),
                    decoration: BoxDecoration(
                      color: isSelected ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(color: isSelected ? const Color(0xFF0F172A) : const Color(0xFFE2E8F0)),
                    ),
                    child: Text(
                      c,
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: isSelected ? Colors.white : const Color(0xFF334155),
                      ),
                    ),
                  ),
                );
              }).toList(),
            ),
            const SizedBox(height: 20),

            // 3. Price Range with Histogram
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                const Text('Price Range', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
                Text('\$${_priceRange.start.toInt()}K - \$${_priceRange.end.toInt()}K', style: const TextStyle(fontSize: 13, fontWeight: FontWeight.w900, color: Color(0xFF0F172A))),
              ],
            ),
            const SizedBox(height: 12),

            // Visual Histogram
            SizedBox(
              height: 48,
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.end,
                children: _histogramBars.asMap().entries.map((e) {
                  final barPos = (e.key / (_histogramBars.length - 1)) * 300;
                  final inRange = barPos >= _priceRange.start && barPos <= _priceRange.end;
                  return Expanded(
                    child: Container(
                      margin: const EdgeInsets.symmetric(horizontal: 1.5),
                      height: e.value * 0.45,
                      decoration: BoxDecoration(
                        color: inRange ? const Color(0xFF0F172A) : Colors.grey.shade200,
                        borderRadius: const BorderRadius.vertical(top: Radius.circular(2)),
                      ),
                    ),
                  );
                }).toList(),
              ),
            ),
            RangeSlider(
              values: _priceRange,
              min: 20,
              max: 300,
              divisions: 28,
              activeColor: const Color(0xFF0F172A),
              inactiveColor: Colors.grey.shade200,
              onChanged: (vals) => setState(() => _priceRange = vals),
            ),
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Text('\$${_priceRange.start.toInt()}K', style: const TextStyle(fontSize: 11, color: Color(0xFF64748B), fontWeight: FontWeight.bold)),
                Text('\$${_priceRange.end.toInt()}K', style: const TextStyle(fontSize: 11, color: Color(0xFF64748B), fontWeight: FontWeight.bold)),
              ],
            ),
            const SizedBox(height: 20),

            // 4. Sort By
            const Text('Sort By', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: _sortOptions.map((s) {
                final isSelected = _sortBy == s;
                return GestureDetector(
                  onTap: () => setState(() => _sortBy = s),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
                    decoration: BoxDecoration(
                      color: isSelected ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(color: isSelected ? const Color(0xFF0F172A) : const Color(0xFFE2E8F0)),
                    ),
                    child: Text(
                      s,
                      style: TextStyle(
                        fontSize: 12,
                        fontWeight: FontWeight.bold,
                        color: isSelected ? Colors.white : const Color(0xFF334155),
                      ),
                    ),
                  ),
                );
              }).toList(),
            ),
            const SizedBox(height: 20),

            // 5. Rating
            const Text('Rating', style: TextStyle(fontSize: 13, fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
            const SizedBox(height: 10),
            Wrap(
              spacing: 8,
              children: _ratings.map((r) {
                final isSelected = _rating == r;
                return GestureDetector(
                  onTap: () => setState(() => _rating = r),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 8),
                    decoration: BoxDecoration(
                      color: isSelected ? const Color(0xFF0F172A) : const Color(0xFFF8FAFC),
                      borderRadius: BorderRadius.circular(20),
                      border: Border.all(color: isSelected ? const Color(0xFF0F172A) : const Color(0xFFE2E8F0)),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        const Icon(Icons.star, size: 14, color: Color(0xFFFBBF24)),
                        const SizedBox(width: 4),
                        Text(
                          r == 'All' ? 'All' : r,
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            color: isSelected ? Colors.white : const Color(0xFF334155),
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              }).toList(),
            ),
            const SizedBox(height: 28),

            // Action Buttons: Reset & Apply
            Row(
              children: [
                Expanded(
                  child: OutlinedButton(
                    onPressed: () {
                      setState(() {
                        _brand = 'All';
                        _condition = 'All';
                        _priceRange = const RangeValues(80, 200);
                        _sortBy = 'Most Recent';
                        _rating = 'All';
                      });
                    },
                    style: OutlinedButton.styleFrom(
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
                      side: const BorderSide(color: Color(0xFFE2E8F0)),
                    ),
                    child: const Text('Reset', style: TextStyle(fontWeight: FontWeight.bold, color: Color(0xFF0F172A))),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: ElevatedButton(
                    onPressed: () {
                      widget.onApply({
                        'brand': _brand,
                        'condition': _condition,
                        'minPrice': _priceRange.start * 1000,
                        'maxPrice': _priceRange.end * 1000,
                        'sortBy': _sortBy,
                        'rating': _rating,
                      });
                      Navigator.pop(context);
                    },
                    style: ElevatedButton.styleFrom(
                      backgroundColor: const Color(0xFF0F172A),
                      foregroundColor: Colors.white,
                      padding: const EdgeInsets.symmetric(vertical: 14),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24)),
                    ),
                    child: const Text('Apply', style: TextStyle(fontWeight: FontWeight.bold)),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
