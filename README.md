# SWAPEX — Premier Car Exchange & Marketplace (Flutter App)

This project has been converted into a cross-platform **Flutter** application supporting **Web**, **Android**, **iOS**, and **Desktop**.

---

## 🚀 How to Run the App

The Flutter project is located in the [`swapex_flutter/`](./swapex_flutter) folder.

### Step 1: Navigate to the Flutter project folder
```bash
cd swapex_flutter
```

### Step 2: Run on your desired platform

#### 🌐 Web (Chrome Preview)
```bash
flutter run -d chrome --web-port 3000
```
> **Tip**: In Chrome, press `F12` and click the **Mobile device icon** (`Ctrl + Shift + M`) to toggle between **Desktop/Web Layout** (Sidebar navigation) and **Mobile Layout** (Bottom navigation).

#### 🪟 Windows Desktop
```bash
flutter run -d windows
```

#### 📱 Android (Emulator or Connected Phone)
```bash
flutter run -d android
```

#### 🍎 iOS (Mac / Simulator)
```bash
flutter run -d ios
```

---

## 🛠️ Project Structure

- `swapex_flutter/lib/core/theme/`: Custom Auto-Ultimate & Garibook inspired theme (`app_theme.dart`, `app_colors.dart`, `responsive.dart`).
- `swapex_flutter/lib/core/widgets/`: Responsive layout shell (`app_shell.dart`, `app_sidebar.dart`).
- `swapex_flutter/lib/core/services/`: Firebase Auth & Cloud Firestore real-time service.
- `swapex_flutter/lib/core/providers/`: Riverpod state management & data streams.
- `swapex_flutter/lib/features/`: Complete feature screens (Home, Dashboard, Browse, Details, Offers, Messages, Profile, Pricing, Agreements, Marketplace, Financing, Compare, Saved Searches, Admin suite).
