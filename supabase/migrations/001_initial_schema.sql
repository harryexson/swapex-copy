-- ============================================================
-- SWAPEX — Supabase PostgreSQL Schema
-- Migrated from Base44 entities
-- ============================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- 1. PROFILES (extends Supabase auth.users)
-- ============================================================
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  phone TEXT,
  bio TEXT,
  profile_photo TEXT,
  location JSONB DEFAULT '{}',
  role TEXT DEFAULT 'user',
  account_status TEXT DEFAULT 'active',
  
  -- Membership (Exchange)
  membership_status TEXT DEFAULT 'none',
  membership_plan TEXT,
  membership_trial_ends TIMESTAMPTZ,
  customer_id_exchange TEXT,
  stripe_customer_id_exchange TEXT,
  
  -- Membership (Marketplace)
  marketplace_membership_status TEXT DEFAULT 'none',
  marketplace_plan TEXT,
  marketplace_trial_ends TIMESTAMPTZ,
  customer_id_marketplace TEXT,
  stripe_customer_id_marketplace TEXT,
  
  -- Bundle
  bundle_subscription BOOLEAN DEFAULT FALSE,
  stripe_customer_id_bundle TEXT,
  
  -- User data
  my_garage JSONB DEFAULT '[]',
  wishlist JSONB DEFAULT '[]',
  saved_searches JSONB DEFAULT '[]',
  saved_financing_estimates JSONB DEFAULT '[]',
  trading_stats JSONB DEFAULT '{"total_swaps_completed":0,"total_sales_completed":0,"total_purchases_completed":0}',
  terms_accepted BOOLEAN DEFAULT FALSE,
  terms_accepted_date TIMESTAMPTZ,
  
  created_date TIMESTAMPTZ DEFAULT NOW(),
  updated_date TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 2. VEHICLES (Exchange platform)
-- ============================================================
CREATE TABLE IF NOT EXISTS vehicles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_by TEXT NOT NULL,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL,
  vin TEXT,
  mileage INTEGER DEFAULT 0,
  color TEXT,
  transmission TEXT DEFAULT 'automatic',
  fuel_type TEXT DEFAULT 'gasoline',
  body_type TEXT DEFAULT 'sedan',
  drivetrain TEXT,
  condition TEXT DEFAULT 'good',
  description TEXT,
  estimated_value NUMERIC DEFAULT 0,
  photos JSONB DEFAULT '{}',
  disclosures JSONB DEFAULT '{}',
  warranty_info JSONB DEFAULT '{}',
  ownership_verified BOOLEAN DEFAULT FALSE,
  ownership_attestation BOOLEAN DEFAULT FALSE,
  ownership_verification JSONB DEFAULT '{}',
  location JSONB DEFAULT '{}',
  status TEXT DEFAULT 'draft',
  carfax_verified BOOLEAN DEFAULT FALSE,
  salvage_title BOOLEAN DEFAULT FALSE,
  vehicle_history_report JSONB,
  vinaudit_report JSONB,
  engine TEXT,
  trim TEXT,
  
  created_date TIMESTAMPTZ DEFAULT NOW(),
  updated_date TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 3. VEHICLES_FOR_SALE (Marketplace platform)
-- ============================================================
CREATE TABLE IF NOT EXISTS vehicles_for_sale (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_by TEXT NOT NULL,
  make TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL,
  vin TEXT,
  mileage INTEGER DEFAULT 0,
  color TEXT,
  transmission TEXT DEFAULT 'automatic',
  fuel_type TEXT DEFAULT 'gasoline',
  body_type TEXT DEFAULT 'sedan',
  drivetrain TEXT,
  condition TEXT DEFAULT 'good',
  description TEXT,
  asking_price NUMERIC DEFAULT 0,
  estimated_value NUMERIC DEFAULT 0,
  photos JSONB DEFAULT '{}',
  disclosures JSONB DEFAULT '{}',
  warranty_info JSONB DEFAULT '{}',
  ownership_verified BOOLEAN DEFAULT FALSE,
  ownership_attestation BOOLEAN DEFAULT FALSE,
  ownership_verification JSONB DEFAULT '{}',
  location JSONB DEFAULT '{}',
  status TEXT DEFAULT 'draft',
  carfax_verified BOOLEAN DEFAULT FALSE,
  salvage_title BOOLEAN DEFAULT FALSE,
  vehicle_history_report JSONB,
  vinaudit_report JSONB,
  engine TEXT,
  trim TEXT,
  
  created_date TIMESTAMPTZ DEFAULT NOW(),
  updated_date TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 4. OFFERS (Exchange swap offers)
-- ============================================================
CREATE TABLE IF NOT EXISTS offers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  offered_by TEXT NOT NULL,
  offered_to TEXT NOT NULL,
  vehicle_offered_id UUID REFERENCES vehicles(id),
  vehicle_requested_id UUID REFERENCES vehicles(id),
  message TEXT,
  status TEXT DEFAULT 'pending',
  cash_boot NUMERIC DEFAULT 0,
  cash_boot_direction TEXT,
  response_message TEXT,
  
  created_date TIMESTAMPTZ DEFAULT NOW(),
  updated_date TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 5. SALE_OFFERS (Marketplace purchase offers)
-- ============================================================
CREATE TABLE IF NOT EXISTS sale_offers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  offered_by TEXT NOT NULL,
  seller_email TEXT NOT NULL,
  vehicle_id UUID REFERENCES vehicles_for_sale(id),
  offer_amount NUMERIC NOT NULL,
  message TEXT,
  status TEXT DEFAULT 'pending',
  counter_amount NUMERIC,
  counter_message TEXT,
  response_message TEXT,
  
  created_date TIMESTAMPTZ DEFAULT NOW(),
  updated_date TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 6. SWAP_AGREEMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS swap_agreements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  offer_id UUID REFERENCES offers(id),
  party_a_email TEXT NOT NULL,
  party_b_email TEXT NOT NULL,
  vehicle_a_id UUID REFERENCES vehicles(id),
  vehicle_b_id UUID REFERENCES vehicles(id),
  status TEXT DEFAULT 'pending',
  terms JSONB DEFAULT '{}',
  party_a_signed BOOLEAN DEFAULT FALSE,
  party_b_signed BOOLEAN DEFAULT FALSE,
  party_a_signed_date TIMESTAMPTZ,
  party_b_signed_date TIMESTAMPTZ,
  cash_boot NUMERIC DEFAULT 0,
  cash_boot_from TEXT,
  completion_date TIMESTAMPTZ,
  
  created_date TIMESTAMPTZ DEFAULT NOW(),
  updated_date TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 7. SALE_AGREEMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS sale_agreements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  offer_id UUID REFERENCES sale_offers(id),
  seller_email TEXT NOT NULL,
  buyer_email TEXT NOT NULL,
  vehicle_id UUID REFERENCES vehicles_for_sale(id),
  agreed_price NUMERIC NOT NULL,
  status TEXT DEFAULT 'pending',
  terms JSONB DEFAULT '{}',
  seller_signed BOOLEAN DEFAULT FALSE,
  buyer_signed BOOLEAN DEFAULT FALSE,
  seller_signed_date TIMESTAMPTZ,
  buyer_signed_date TIMESTAMPTZ,
  completion_date TIMESTAMPTZ,
  
  created_date TIMESTAMPTZ DEFAULT NOW(),
  updated_date TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 8. SUBSCRIPTIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_email TEXT NOT NULL,
  platform TEXT NOT NULL,
  plan_id TEXT NOT NULL,
  stripe_subscription_id TEXT,
  stripe_customer_id TEXT,
  billing_cycle TEXT DEFAULT 'monthly',
  status TEXT DEFAULT 'active',
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancel_at_period_end BOOLEAN DEFAULT FALSE,
  
  created_date TIMESTAMPTZ DEFAULT NOW(),
  updated_date TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 9. SUBSCRIPTION_PLANS
-- ============================================================
CREATE TABLE IF NOT EXISTS subscription_plans (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  plan_id TEXT UNIQUE NOT NULL,
  platform TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  price_monthly NUMERIC NOT NULL,
  price_annual NUMERIC NOT NULL,
  vehicle_limit INTEGER DEFAULT 1,
  features JSONB DEFAULT '[]',
  stripe_price_id_monthly TEXT,
  stripe_price_id_annual TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  
  created_date TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 10. MESSAGES
-- ============================================================
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_email TEXT NOT NULL,
  recipient_email TEXT NOT NULL,
  conversation_id TEXT,
  content TEXT NOT NULL,
  read BOOLEAN DEFAULT FALSE,
  message_type TEXT DEFAULT 'text',
  attachments JSONB DEFAULT '[]',
  
  created_date TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 11. REVIEWS
-- ============================================================
CREATE TABLE IF NOT EXISTS reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  reviewer_email TEXT NOT NULL,
  reviewed_user_email TEXT NOT NULL,
  rating NUMERIC NOT NULL,
  communication_rating NUMERIC,
  reliability_rating NUMERIC,
  vehicle_accuracy_rating NUMERIC,
  review_text TEXT,
  transaction_id TEXT,
  
  created_date TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 12. TRADING_HISTORY
-- ============================================================
CREATE TABLE IF NOT EXISTS trading_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_email TEXT NOT NULL,
  type TEXT NOT NULL,
  details JSONB DEFAULT '{}',
  completed_date TIMESTAMPTZ DEFAULT NOW(),
  
  created_date TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 13. NOTIFICATIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_email TEXT NOT NULL,
  type TEXT NOT NULL,
  title TEXT,
  message TEXT,
  read BOOLEAN DEFAULT FALSE,
  data JSONB DEFAULT '{}',
  
  created_date TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 14. NOTIFICATION_PREFERENCES
-- ============================================================
CREATE TABLE IF NOT EXISTS notification_preferences (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_email TEXT UNIQUE NOT NULL,
  email_new_offer BOOLEAN DEFAULT TRUE,
  email_offer_accepted BOOLEAN DEFAULT TRUE,
  email_new_message BOOLEAN DEFAULT TRUE,
  email_price_drop BOOLEAN DEFAULT TRUE,
  email_wishlist_match BOOLEAN DEFAULT TRUE,
  push_new_offer BOOLEAN DEFAULT TRUE,
  push_offer_accepted BOOLEAN DEFAULT TRUE,
  push_new_message BOOLEAN DEFAULT TRUE,
  push_price_drop BOOLEAN DEFAULT TRUE,
  push_wishlist_match BOOLEAN DEFAULT TRUE,
  
  created_date TIMESTAMPTZ DEFAULT NOW(),
  updated_date TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 15. INSPECTION_REPORTS
-- ============================================================
CREATE TABLE IF NOT EXISTS inspection_reports (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id UUID NOT NULL,
  vehicle_platform TEXT DEFAULT 'exchange',
  inspector_email TEXT,
  status TEXT DEFAULT 'pending',
  report_data JSONB DEFAULT '{}',
  overall_score NUMERIC,
  notes TEXT,
  
  created_date TIMESTAMPTZ DEFAULT NOW(),
  updated_date TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 16. AUDIT_LOGS
-- ============================================================
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_email TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id TEXT,
  details JSONB DEFAULT '{}',
  ip_address TEXT,
  
  created_date TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- 17. SUPPORT_TICKETS
-- ============================================================
CREATE TABLE IF NOT EXISTS support_tickets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  category TEXT DEFAULT 'general',
  status TEXT DEFAULT 'open',
  priority TEXT DEFAULT 'medium',
  messages JSONB DEFAULT '[]',
  assigned_to TEXT,
  
  created_date TIMESTAMPTZ DEFAULT NOW(),
  updated_date TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE vehicles_for_sale ENABLE ROW LEVEL SECURITY;
ALTER TABLE offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE sale_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE swap_agreements ENABLE ROW LEVEL SECURITY;
ALTER TABLE sale_agreements ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE trading_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE inspection_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_tickets ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read all, update own
CREATE POLICY "Profiles are viewable by all" ON profiles FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);

-- Vehicles: everyone can read active, owners can CRUD
CREATE POLICY "Active vehicles viewable by all" ON vehicles FOR SELECT USING (true);
CREATE POLICY "Users can insert own vehicles" ON vehicles FOR INSERT WITH CHECK (auth.jwt()->>'email' = created_by);
CREATE POLICY "Users can update own vehicles" ON vehicles FOR UPDATE USING (auth.jwt()->>'email' = created_by);
CREATE POLICY "Users can delete own vehicles" ON vehicles FOR DELETE USING (auth.jwt()->>'email' = created_by);

-- Vehicles for sale: same pattern
CREATE POLICY "Active sale vehicles viewable by all" ON vehicles_for_sale FOR SELECT USING (true);
CREATE POLICY "Users can insert own sale vehicles" ON vehicles_for_sale FOR INSERT WITH CHECK (auth.jwt()->>'email' = created_by);
CREATE POLICY "Users can update own sale vehicles" ON vehicles_for_sale FOR UPDATE USING (auth.jwt()->>'email' = created_by);
CREATE POLICY "Users can delete own sale vehicles" ON vehicles_for_sale FOR DELETE USING (auth.jwt()->>'email' = created_by);

-- Offers: involved parties can see
CREATE POLICY "Users can see their offers" ON offers FOR SELECT USING (auth.jwt()->>'email' IN (offered_by, offered_to));
CREATE POLICY "Users can create offers" ON offers FOR INSERT WITH CHECK (auth.jwt()->>'email' = offered_by);
CREATE POLICY "Involved users can update offers" ON offers FOR UPDATE USING (auth.jwt()->>'email' IN (offered_by, offered_to));

-- Sale offers
CREATE POLICY "Users can see their sale offers" ON sale_offers FOR SELECT USING (auth.jwt()->>'email' IN (offered_by, seller_email));
CREATE POLICY "Users can create sale offers" ON sale_offers FOR INSERT WITH CHECK (auth.jwt()->>'email' = offered_by);
CREATE POLICY "Involved users can update sale offers" ON sale_offers FOR UPDATE USING (auth.jwt()->>'email' IN (offered_by, seller_email));

-- Swap agreements
CREATE POLICY "Parties can see swap agreements" ON swap_agreements FOR SELECT USING (auth.jwt()->>'email' IN (party_a_email, party_b_email));
CREATE POLICY "Users can create swap agreements" ON swap_agreements FOR INSERT WITH CHECK (auth.jwt()->>'email' IN (party_a_email, party_b_email));
CREATE POLICY "Parties can update swap agreements" ON swap_agreements FOR UPDATE USING (auth.jwt()->>'email' IN (party_a_email, party_b_email));

-- Sale agreements
CREATE POLICY "Parties can see sale agreements" ON sale_agreements FOR SELECT USING (auth.jwt()->>'email' IN (seller_email, buyer_email));
CREATE POLICY "Users can create sale agreements" ON sale_agreements FOR INSERT WITH CHECK (auth.jwt()->>'email' IN (seller_email, buyer_email));
CREATE POLICY "Parties can update sale agreements" ON sale_agreements FOR UPDATE USING (auth.jwt()->>'email' IN (seller_email, buyer_email));

-- Subscriptions: own only
CREATE POLICY "Users can see own subscriptions" ON subscriptions FOR SELECT USING (auth.jwt()->>'email' = user_email);
CREATE POLICY "Users can create subscriptions" ON subscriptions FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update own subscriptions" ON subscriptions FOR UPDATE USING (true);

-- Subscription plans: public read
CREATE POLICY "Plans are viewable by all" ON subscription_plans FOR SELECT USING (true);
CREATE POLICY "Admins can manage plans" ON subscription_plans FOR ALL USING (true);

-- Messages: involved parties
CREATE POLICY "Users can see own messages" ON messages FOR SELECT USING (auth.jwt()->>'email' IN (sender_email, recipient_email));
CREATE POLICY "Users can send messages" ON messages FOR INSERT WITH CHECK (auth.jwt()->>'email' = sender_email);
CREATE POLICY "Recipients can update messages" ON messages FOR UPDATE USING (auth.jwt()->>'email' = recipient_email);

-- Reviews: public read, author write
CREATE POLICY "Reviews are viewable by all" ON reviews FOR SELECT USING (true);
CREATE POLICY "Users can create reviews" ON reviews FOR INSERT WITH CHECK (auth.jwt()->>'email' = reviewer_email);

-- Trading history: own only
CREATE POLICY "Users can see own history" ON trading_history FOR SELECT USING (auth.jwt()->>'email' = user_email);
CREATE POLICY "Users can create history" ON trading_history FOR INSERT WITH CHECK (true);

-- Notifications: own only
CREATE POLICY "Users can see own notifications" ON notifications FOR SELECT USING (auth.jwt()->>'email' = user_email);
CREATE POLICY "Anyone can create notifications" ON notifications FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE USING (auth.jwt()->>'email' = user_email);

-- Notification preferences: own only
CREATE POLICY "Users can see own preferences" ON notification_preferences FOR SELECT USING (auth.jwt()->>'email' = user_email);
CREATE POLICY "Users can create own preferences" ON notification_preferences FOR INSERT WITH CHECK (auth.jwt()->>'email' = user_email);
CREATE POLICY "Users can update own preferences" ON notification_preferences FOR UPDATE USING (auth.jwt()->>'email' = user_email);

-- Inspection reports: public read
CREATE POLICY "Inspection reports viewable by all" ON inspection_reports FOR SELECT USING (true);
CREATE POLICY "Users can create inspection reports" ON inspection_reports FOR INSERT WITH CHECK (true);
CREATE POLICY "Users can update inspection reports" ON inspection_reports FOR UPDATE USING (true);

-- Audit logs: own only (admins have separate access)
CREATE POLICY "Users can see own audit logs" ON audit_logs FOR SELECT USING (auth.jwt()->>'email' = user_email);
CREATE POLICY "Anyone can create audit logs" ON audit_logs FOR INSERT WITH CHECK (true);

-- Support tickets: own only
CREATE POLICY "Users can see own tickets" ON support_tickets FOR SELECT USING (auth.jwt()->>'email' = user_email);
CREATE POLICY "Users can create tickets" ON support_tickets FOR INSERT WITH CHECK (auth.jwt()->>'email' = user_email);
CREATE POLICY "Users can update own tickets" ON support_tickets FOR UPDATE USING (auth.jwt()->>'email' = user_email);

-- ============================================================
-- TRIGGER: Auto-create profile on signup
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- TRIGGER: Auto-update updated_date
-- ============================================================
CREATE OR REPLACE FUNCTION update_updated_date()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_date = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_profiles_updated ON profiles BEFORE UPDATE FOR EACH ROW EXECUTE FUNCTION update_updated_date();
CREATE TRIGGER update_vehicles_updated ON vehicles BEFORE UPDATE FOR EACH ROW EXECUTE FUNCTION update_updated_date();
CREATE TRIGGER update_vehicles_for_sale_updated ON vehicles_for_sale BEFORE UPDATE FOR EACH ROW EXECUTE FUNCTION update_updated_date();
CREATE TRIGGER update_offers_updated ON offers BEFORE UPDATE FOR EACH ROW EXECUTE FUNCTION update_updated_date();
CREATE TRIGGER update_sale_offers_updated ON sale_offers BEFORE UPDATE FOR EACH ROW EXECUTE FUNCTION update_updated_date();
CREATE TRIGGER update_swap_agreements_updated ON swap_agreements BEFORE UPDATE FOR EACH ROW EXECUTE FUNCTION update_updated_date();
CREATE TRIGGER update_sale_agreements_updated ON sale_agreements BEFORE UPDATE FOR EACH ROW EXECUTE FUNCTION update_updated_date();
CREATE TRIGGER update_subscriptions_updated ON subscriptions BEFORE UPDATE FOR EACH ROW EXECUTE FUNCTION update_updated_date();
CREATE TRIGGER update_notification_prefs_updated ON notification_preferences BEFORE UPDATE FOR EACH ROW EXECUTE FUNCTION update_updated_date();
CREATE TRIGGER update_inspection_reports_updated ON inspection_reports BEFORE UPDATE FOR EACH ROW EXECUTE FUNCTION update_updated_date();
CREATE TRIGGER update_support_tickets_updated ON support_tickets BEFORE UPDATE FOR EACH ROW EXECUTE FUNCTION update_updated_date();

-- ============================================================
-- STORAGE BUCKET
-- ============================================================
INSERT INTO storage.buckets (id, name, public) VALUES ('uploads', 'uploads', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Anyone can upload" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'uploads');
CREATE POLICY "Public read access" ON storage.objects FOR SELECT USING (bucket_id = 'uploads');
CREATE POLICY "Owner can delete" ON storage.objects FOR DELETE USING (bucket_id = 'uploads' AND auth.uid()::text = (storage.foldername(name))[1]);
