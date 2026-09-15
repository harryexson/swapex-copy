-- ============================================================
-- SWAPEX — Security hardening pass
-- Fixes RLS policies from 001 that used `USING (true)` /
-- `WITH CHECK (true)` on writes, which let any authenticated
-- (in some cases any anon) request write rows for arbitrary users.
-- ============================================================

-- ----------------------------------------------------------------
-- Subscriptions: billing state must never be writable by the
-- client. Real writes happen server-side (service role) from the
-- Stripe webhook handler, which bypasses RLS entirely. Drop the
-- permissive client policies so a signed-in user can no longer
-- grant themselves (or anyone else) a paid membership.
-- ----------------------------------------------------------------
DROP POLICY IF EXISTS "Users can create subscriptions" ON subscriptions;
DROP POLICY IF EXISTS "Users can update own subscriptions" ON subscriptions;

-- ----------------------------------------------------------------
-- Subscription plans: pricing must only be editable by admins,
-- not "true" (i.e. anyone).
-- ----------------------------------------------------------------
DROP POLICY IF EXISTS "Admins can manage plans" ON subscription_plans;
CREATE POLICY "Admins can manage plans" ON subscription_plans
  FOR ALL
  USING (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'))
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- ----------------------------------------------------------------
-- Notifications: only the system (service role, bypasses RLS) or
-- an admin should create a notification *for* another user. A
-- regular signed-in user should not be able to insert notification
-- rows targeting arbitrary user_email values.
-- ----------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can create notifications" ON notifications;
CREATE POLICY "Admins can create notifications" ON notifications
  FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin'));

-- ----------------------------------------------------------------
-- Inspection reports: require an authenticated session to write
-- (was previously writable by anon too).
-- ----------------------------------------------------------------
DROP POLICY IF EXISTS "Users can create inspection reports" ON inspection_reports;
DROP POLICY IF EXISTS "Users can update inspection reports" ON inspection_reports;
CREATE POLICY "Authenticated users can create inspection reports" ON inspection_reports
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Authenticated users can update inspection reports" ON inspection_reports
  FOR UPDATE USING (auth.role() = 'authenticated');

-- ----------------------------------------------------------------
-- Audit logs: writes should come from authenticated sessions (or
-- the service role for system-generated entries), not anon.
-- ----------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can create audit logs" ON audit_logs;
CREATE POLICY "Authenticated users can create audit logs" ON audit_logs
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- ----------------------------------------------------------------
-- Trading history: a user should only be able to record history
-- rows about themselves, not arbitrary user_email values.
-- ----------------------------------------------------------------
DROP POLICY IF EXISTS "Users can create history" ON trading_history;
CREATE POLICY "Users can create own history" ON trading_history
  FOR INSERT WITH CHECK (auth.jwt()->>'email' = user_email);

-- ----------------------------------------------------------------
-- Storage: require an authenticated session to upload, and scope
-- uploads to a per-user folder (uploads/<uid>/...) so one user
-- can't overwrite/flood another user's files. Existing public read
-- policy is left as-is (listing photos publicly is expected here).
-- ----------------------------------------------------------------
DROP POLICY IF EXISTS "Anyone can upload" ON storage.objects;
CREATE POLICY "Authenticated users can upload to their folder" ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'uploads'
    AND auth.role() = 'authenticated'
    AND auth.uid()::text = (storage.foldername(name))[1]
  );
