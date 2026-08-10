import 'package:flutter/material.dart';

/// SWAPEX brand color palette
/// Faithfully blending Auto Ultimate (clean minimalist studio automotive UI)
/// and Garibook (vibrant travel & booking experience)
class AppColors {
  AppColors._();

  // ─── Brand Primary (Auto Ultimate Dark Slate) ──────────────
  static const Color primary = Color(0xFF0F172A);       // Slate 900
  static const Color primaryLight = Color(0xFF1E293B);   // Slate 800
  static const Color primaryMedium = Color(0xFF334155);  // Slate 700

  // ─── Brand Blue Accent (Garibook Royal Action Blue) ────────
  static const Color actionBlue = Color(0xFF1D64F2);     // Garibook Royal Blue
  static const Color actionBlueLight = Color(0xFFEBF2FE);// Soft Blue Surface
  static const Color actionBlueDark = Color(0xFF0E4AD1);

  // ─── Brand Accent (Auto Ultimate Amber / Star Gold) ────────
  static const Color accent = Color(0xFFF59E0B);         // Amber 500
  static const Color accentLight = Color(0xFFFBBF24);    // Amber 400
  static const Color accentDark = Color(0xFFD97706);     // Amber 600
  static const Color accentSurface = Color(0xFFFEF3C7);  // Amber 100
  static const Color starGold = Color(0xFFFBBF24);       // Rating Stars
  static const Color heartRed = Color(0xFFF43F5E);       // Favourites Heart

  // ─── Pure Clean Surfaces (Auto Ultimate Studio Look) ───────
  static const Color background = Color(0xFFF8FAFC);     // Slate 50 / Pure Off-white
  static const Color surface = Color(0xFFFFFFFF);
  static const Color surfaceVariant = Color(0xFFF1F5F9); // Slate 100
  static const Color cardBorder = Color(0xFFE2E8F0);     // Slate 200
  static const Color divider = Color(0xFFF1F5F9);

  // ─── Text ──────────────────────────────────────────────────
  static const Color textPrimary = Color(0xFF0F172A);    // Pure Slate 900
  static const Color textSecondary = Color(0xFF64748B);  // Slate 500
  static const Color textTertiary = Color(0xFF94A3B8);   // Slate 400
  static const Color textOnPrimary = Color(0xFFFFFFFF);
  static const Color textOnAccent = Color(0xFFFFFFFF);

  // ─── Status ────────────────────────────────────────────────
  static const Color success = Color(0xFF10B981);        // Emerald 500
  static const Color successLight = Color(0xFFD1FAE5);   // Emerald 100
  static const Color successDark = Color(0xFF059669);     // Emerald 600
  static const Color error = Color(0xFFEF4444);          // Red 500
  static const Color errorLight = Color(0xFFFEE2E2);     // Red 100
  static const Color warning = Color(0xFFF59E0B);        // Amber 500
  static const Color warningLight = Color(0xFFFEF3C7);   // Amber 100
  static const Color info = Color(0xFF3B82F6);           // Blue 500
  static const Color infoLight = Color(0xFFDBEAFE);      // Blue 100

  // ─── Gradients ─────────────────────────────────────────────
  static const LinearGradient accentGradient = LinearGradient(
    colors: [accent, Color(0xFFF97316)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient blueActionGradient = LinearGradient(
    colors: [Color(0xFF1D64F2), Color(0xFF2563EB)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient heroGradient = LinearGradient(
    colors: [Color(0xFFF8FAFC), Color(0xFFFFFFFF), Color(0xFFEBF2FE)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient darkGradient = LinearGradient(
    colors: [Color(0xFF0F172A), Color(0xFF1E293B)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );

  static const LinearGradient blueGradient = LinearGradient(
    colors: [Color(0xFFEFF6FF), Color(0xFFF5F3FF)],
    begin: Alignment.topLeft,
    end: Alignment.bottomRight,
  );
}
