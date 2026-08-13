import { supabase } from './supabaseClient';

/**
 * Supabase DB Compatibility Layer
 * 
 * Mimics Base44's entity API so that frontend migration is minimal.
 * 
 * Base44 pattern:  base44.entities.Vehicle.filter({ created_by: email }, '-created_date')
 * Supabase pattern: db.vehicles.filter({ created_by: email }, '-created_date')
 * 
 * Supported methods: .list(sort), .filter(filters, sort), .create(data), .update(id, data), .delete(id)
 */

function createEntityHelper(tableName) {
  return {
    /**
     * List all records with optional sorting
     * @param {string} sort - Sort string like '-created_date' (prefix - for desc)
     */
    async list(sort) {
      let query = supabase.from(tableName).select('*');
      
      if (sort) {
        const desc = sort.startsWith('-');
        const column = desc ? sort.slice(1) : sort;
        query = query.order(column, { ascending: !desc });
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },

    /**
     * Filter records by field values with optional sorting
     * @param {Object} filters - Key-value pairs for WHERE clause
     * @param {string} sort - Sort string like '-created_date'
     */
    async filter(filters = {}, sort) {
      let query = supabase.from(tableName).select('*');
      
      // Apply filters
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          query = query.eq(key, value);
        }
      });
      
      // Apply sorting
      if (sort) {
        const desc = sort.startsWith('-');
        const column = desc ? sort.slice(1) : sort;
        query = query.order(column, { ascending: !desc });
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },

    /**
     * Create a new record
     * @param {Object} data - Record data
     * @returns {Object} Created record
     */
    async create(data) {
      const { data: created, error } = await supabase
        .from(tableName)
        .insert(data)
        .select()
        .single();
      
      if (error) throw error;
      return created;
    },

    /**
     * Update a record by ID
     * @param {string} id - Record UUID
     * @param {Object} data - Fields to update
     * @returns {Object} Updated record
     */
    async update(id, data) {
      const { data: updated, error } = await supabase
        .from(tableName)
        .update(data)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return updated;
    },

    /**
     * Delete a record by ID
     * @param {string} id - Record UUID
     */
    async delete(id) {
      const { error } = await supabase
        .from(tableName)
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },

    /**
     * Get a single record by ID
     * @param {string} id - Record UUID
     * @returns {Object|null}
     */
    async get(id) {
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) {
        if (error.code === 'PGRST116') return null; // Not found
        throw error;
      }
      return data;
    },
  };
}

/**
 * Database access object — drop-in replacement for base44.entities.*
 * 
 * Usage:
 *   import { db } from '@/api/db';
 *   const vehicles = await db.vehicles.filter({ created_by: email }, '-created_date');
 *   const vehicle = await db.vehicles.create({ make: 'Toyota', ... });
 */
export const db = {
  // Core tables — map Base44 entity names to Supabase table names
  vehicles: createEntityHelper('vehicles'),
  vehiclesForSale: createEntityHelper('vehicles_for_sale'),
  offers: createEntityHelper('offers'),
  saleOffers: createEntityHelper('sale_offers'),
  swapAgreements: createEntityHelper('swap_agreements'),
  saleAgreements: createEntityHelper('sale_agreements'),
  subscriptions: createEntityHelper('subscriptions'),
  subscriptionPlans: createEntityHelper('subscription_plans'),
  messages: createEntityHelper('messages'),
  reviews: createEntityHelper('reviews'),
  tradingHistory: createEntityHelper('trading_history'),
  notifications: createEntityHelper('notifications'),
  notificationPreferences: createEntityHelper('notification_preferences'),
  inspectionReports: createEntityHelper('inspection_reports'),
  auditLogs: createEntityHelper('audit_logs'),
  supportTickets: createEntityHelper('support_tickets'),
  profiles: createEntityHelper('profiles'),
};

// Also export with capitalized keys for easier migration from base44.entities.Vehicle → db.Vehicle
export const Vehicle = db.vehicles;
export const VehicleForSale = db.vehiclesForSale;
export const Offer = db.offers;
export const SaleOffer = db.saleOffers;
export const SwapAgreement = db.swapAgreements;
export const SaleAgreement = db.saleAgreements;
export const Subscription = db.subscriptions;
export const SubscriptionPlan = db.subscriptionPlans;
export const Message = db.messages;
export const Review = db.reviews;
export const TradingHistory = db.tradingHistory;
export const Notification = db.notifications;
export const NotificationPreference = db.notificationPreferences;
export const InspectionReport = db.inspectionReports;
export const AuditLog = db.auditLogs;
export const SupportTicket = db.supportTickets;
export const User = db.profiles;
