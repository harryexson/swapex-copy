# SwapeX Mobile (React Native / Expo)

New React Native rebuild of the SwapeX mobile app, replacing `swapex_flutter/`.
Talks to the **same Supabase project and schema** as the web app in `../src`
(see `../supabase/migrations/`), so a user's account, listings, offers, and
messages are identical across web and mobile.

## Stack

- Expo SDK 52 + `expo-router` (file-based navigation, mirrors the web app's routes)
- `@supabase/supabase-js` for auth + data (same tables as the web app)
- `@tanstack/react-query` for data fetching/caching
- `zustand` for the small amount of local auth state
- `@stripe/stripe-react-native` (installed, not yet wired — see below)
- `lucide-react-native` icons to match the web app's Lucide icon set

## Getting started

```bash
cd mobile
cp .env.example .env      # fill in the same Supabase project the web app uses
npm install
npx expo start
```

## What's built

- Auth: sign in / sign up against real Supabase auth (no mock/demo bypass — this
  rebuild does not carry over the web app's mock-login backdoor found in the audit)
- Tab navigation: Home, Exchange (swap browse), Marketplace, Messages, Profile
- Vehicle details screen (swap + marketplace)
- Pricing screen wired to `subscription_plans` + a Stripe Checkout hand-off

## What's intentionally stubbed / not yet built

This is a scaffold, not a 1:1 port of every screen in `swapex_flutter/` — see
the full feature inventory that was used to plan this rebuild for the complete
list (offers/negotiations detail, swap agreements + e-signature, financing
calculator, compare vehicles, saved searches, appointment booking, admin
suite, push notifications). Screens follow the same pattern as `browse.tsx` /
`vehicle/[id].tsx`, so porting the rest is mostly repeating that pattern
against the matching Supabase table.

**Stripe checkout requires a server-side Edge Function that does not exist
yet** (`supabase/functions/create-subscription-checkout`) — this was the
top finding in the web app audit: the current web app's "checkout" is a
client-side mock that never talks to Stripe. `app/pricing.tsx` already calls
`supabase.functions.invoke("create-subscription-checkout", …)`, so once that
function is deployed (Stripe Checkout Session creation + webhook handler,
service-role Supabase writes to `subscriptions`), both the web app and this
app work against real billing with no further mobile-side changes.

## Design system

Colors/spacing in `src/theme/colors.ts` mirror the web app's Tailwind config
(slate + amber) and `swapex_flutter/lib/core/theme/app_colors.dart`, so all
three surfaces (web, this app, and the legacy Flutter app during transition)
read as one brand.
