import { base44 } from './base44Client';

/**
 * Database access object — drop-in replacement for base44.entities.*
 */
export const db = {
  vehicles: base44.entities.Vehicle,
  vehiclesForSale: base44.entities.VehicleForSale,
  offers: base44.entities.Offer,
  saleOffers: base44.entities.SaleOffer,
  swapAgreements: base44.entities.SwapAgreement,
  saleAgreements: base44.entities.SaleAgreement,
  subscriptions: base44.entities.Subscription,
  subscriptionPlans: base44.entities.SubscriptionPlan,
  messages: base44.entities.ChatMessage,
  reviews: base44.entities.Review,
  tradingHistory: base44.entities.TradingHistory,
  notifications: base44.entities.Notification,
  notificationPreferences: base44.entities.NotificationPreference,
  inspectionReports: base44.entities.InspectionReport,
  auditLogs: base44.entities.AuditLog,
  supportTickets: base44.entities.SupportTicket,
  profiles: base44.entities.User,
};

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
