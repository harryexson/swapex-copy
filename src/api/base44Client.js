import { supabase, isSupabaseConfigured } from './supabaseClient';
import { 
  INITIAL_USERS, 
  INITIAL_SWAP_VEHICLES, 
  INITIAL_MARKETPLACE_VEHICLES, 
  INITIAL_OFFERS, 
  INITIAL_NOTIFICATIONS, 
  INITIAL_MESSAGES,
  INITIAL_SUBSCRIPTION_PLANS,
  INITIAL_USER_SUBSCRIPTIONS
} from './mockData';

// Storage keys
const STORAGE_PREFIX = 'swapex_store_';

const getInitialDataForTable = (tableName) => {
  if (tableName === 'vehicles') return INITIAL_SWAP_VEHICLES;
  if (tableName === 'vehicles_for_sale') return INITIAL_MARKETPLACE_VEHICLES;
  if (tableName === 'profiles' || tableName === 'users') return INITIAL_USERS;
  if (tableName === 'offers' || tableName === 'sale_offers') return INITIAL_OFFERS;
  if (tableName === 'notifications') return INITIAL_NOTIFICATIONS;
  if (tableName === 'chat_messages' || tableName === 'messages') return INITIAL_MESSAGES;
  if (tableName === 'subscription_plans') return INITIAL_SUBSCRIPTION_PLANS;
  if (tableName === 'subscriptions') return INITIAL_USER_SUBSCRIPTIONS;
  return [];
};

const getLocalStore = (tableName) => {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${tableName}`);
    if (raw) {
      return JSON.parse(raw);
    }
    const initial = getInitialDataForTable(tableName);
    localStorage.setItem(`${STORAGE_PREFIX}${tableName}`, JSON.stringify(initial));
    return initial;
  } catch (err) {
    console.warn(`Local store read warning for ${tableName}:`, err);
    return getInitialDataForTable(tableName);
  }
};

const setLocalStore = (tableName, data) => {
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${tableName}`, JSON.stringify(data));
  } catch (err) {
    console.warn(`Local store write warning for ${tableName}:`, err);
  }
};

// Helper to convert PascalCase entities to snake_case table names
const entityToTable = (entityName) => {
  if (entityName === 'User') return 'profiles';
  if (entityName === 'VehicleForSale') return 'vehicles_for_sale';
  if (entityName === 'ChatMessage') return 'chat_messages';
  return entityName.replace(/([A-Z])/g, '_$1').toLowerCase().replace(/^_/, '');
};

const createEntityHelper = (entityName) => {
  const tableName = entityToTable(entityName);
  
  return {
    async list(sort) {
      if (isSupabaseConfigured) {
        try {
          let query = supabase.from(tableName).select('*');
          if (sort) {
            const desc = sort.startsWith('-');
            const column = desc ? sort.slice(1) : sort;
            query = query.order(column, { ascending: !desc });
          }
          const { data, error } = await query;
          if (!error && data && data.length > 0) return data;
        } catch (err) {
          console.warn(`Supabase list fallback for ${tableName}:`, err);
        }
      }

      // Local storage fallback
      let items = [...getLocalStore(tableName)];
      if (sort) {
        const desc = sort.startsWith('-');
        const column = desc ? sort.slice(1) : sort;
        items.sort((a, b) => {
          const valA = a[column] || '';
          const valB = b[column] || '';
          if (valA < valB) return desc ? 1 : -1;
          if (valA > valB) return desc ? -1 : 1;
          return 0;
        });
      }
      return items;
    },

    async filter(filters = {}, sort) {
      if (isSupabaseConfigured) {
        try {
          let query = supabase.from(tableName).select('*');
          Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
              query = query.eq(key, value);
            }
          });
          if (sort) {
            const desc = sort.startsWith('-');
            const column = desc ? sort.slice(1) : sort;
            query = query.order(column, { ascending: !desc });
          }
          const { data, error } = await query;
          if (!error && data) return data;
        } catch (err) {
          console.warn(`Supabase filter fallback for ${tableName}:`, err);
        }
      }

      // Local storage fallback
      let items = getLocalStore(tableName).filter(item => {
        return Object.entries(filters).every(([key, value]) => {
          if (value === undefined || value === null || value === '') return true;
          return String(item[key]).toLowerCase() === String(value).toLowerCase();
        });
      });

      if (sort) {
        const desc = sort.startsWith('-');
        const column = desc ? sort.slice(1) : sort;
        items.sort((a, b) => {
          const valA = a[column] || '';
          const valB = b[column] || '';
          if (valA < valB) return desc ? 1 : -1;
          if (valA > valB) return desc ? -1 : 1;
          return 0;
        });
      }
      return items;
    },

    async create(data) {
      const newRecord = {
        id: data.id || `${tableName.slice(0, 3)}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        created_date: new Date().toISOString(),
        ...data,
      };

      if (isSupabaseConfigured) {
        try {
          const { data: created, error } = await supabase
            .from(tableName)
            .insert(data)
            .select()
            .single();
          if (!error && created) return created;
        } catch (err) {
          console.warn(`Supabase create fallback for ${tableName}:`, err);
        }
      }

      // Local storage fallback
      const items = getLocalStore(tableName);
      items.unshift(newRecord);
      setLocalStore(tableName, items);
      return newRecord;
    },

    async update(id, data) {
      if (isSupabaseConfigured) {
        try {
          const { data: updated, error } = await supabase
            .from(tableName)
            .update(data)
            .eq('id', id)
            .select()
            .single();
          if (!error && updated) return updated;
        } catch (err) {
          console.warn(`Supabase update fallback for ${tableName}:`, err);
        }
      }

      // Local storage fallback
      const items = getLocalStore(tableName);
      const index = items.findIndex(item => item.id === id);
      if (index !== -1) {
        items[index] = { ...items[index], ...data, updated_at: new Date().toISOString() };
        setLocalStore(tableName, items);
        return items[index];
      }
      return { id, ...data };
    },

    async delete(id) {
      if (isSupabaseConfigured) {
        try {
          const { error } = await supabase
            .from(tableName)
            .delete()
            .eq('id', id);
          if (!error) return;
        } catch (err) {
          console.warn(`Supabase delete fallback for ${tableName}:`, err);
        }
      }

      // Local storage fallback
      const items = getLocalStore(tableName).filter(item => item.id !== id);
      setLocalStore(tableName, items);
    },

    async get(id) {
      if (isSupabaseConfigured) {
        try {
          const { data, error } = await supabase
            .from(tableName)
            .select('*')
            .eq('id', id)
            .single();
          if (!error && data) return data;
        } catch (err) {
          console.warn(`Supabase get fallback for ${tableName}:`, err);
        }
      }

      // Local storage fallback
      const items = getLocalStore(tableName);
      const found = items.find(item => item.id === id);
      return found || null;
    }
  };
};

// Dynamic entities proxy
const entitiesProxy = new Proxy({}, {
  get(target, name) {
    if (typeof name === 'string') {
      if (!target[name]) {
        target[name] = createEntityHelper(name);
      }
      return target[name];
    }
  }
});

// File upload support
const uploadFile = async (file) => {
  if (isSupabaseConfigured) {
    try {
      const fileExt = file.name ? file.name.split('.').pop() : 'jpg';
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
      const filePath = `public/${fileName}`;

      const { error } = await supabase.storage
        .from('uploads')
        .upload(filePath, file, { cacheControl: '3600', upsert: false });

      if (!error) {
        const { data: urlData } = supabase.storage
          .from('uploads')
          .getPublicUrl(filePath);
        return { file_url: urlData.publicUrl };
      }
    } catch (err) {
      console.warn('Storage upload fallback:', err);
    }
  }

  // Local object URL fallback
  if (typeof window !== 'undefined' && file instanceof Blob) {
    return { file_url: URL.createObjectURL(file) };
  }
  return { file_url: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?w=800' };
};

// Auth helper matching old base44.auth
const authHelper = {
  async me() {
    const sessionUser = typeof window !== 'undefined' ? localStorage.getItem('swapex_active_user') : null;
    if (sessionUser) {
      try {
        return JSON.parse(sessionUser);
      } catch {
        // Continue
      }
    }

    if (isSupabaseConfigured) {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const user = session.user;
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

          if (profile) {
            return {
              ...profile,
              email: user.email,
              full_name: profile.full_name || user.user_metadata?.full_name || user.email
            };
          }
          return {
            id: user.id,
            email: user.email,
            full_name: user.user_metadata?.full_name || user.email
          };
        }
      } catch (err) {
        console.warn('Supabase auth.me fallback:', err);
      }
    }

    return INITIAL_USERS[0]; // Default to Donna Freeman for seamless preview
  },

  async updateMe(data) {
    const currentUser = await this.me();
    const updated = { ...currentUser, ...data };
    if (typeof window !== 'undefined') {
      localStorage.setItem('swapex_active_user', JSON.stringify(updated));
    }
    return updated;
  },

  async logout(redirectUrl) {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('swapex_active_user');
      if (isSupabaseConfigured) {
        try {
          await supabase.auth.signOut();
        } catch {
          // Ignore
        }
      }
      window.location.href = redirectUrl || '/Login';
    }
  },

  redirectToLogin(redirectUrl) {
    const loginUrl = `/Login${redirectUrl ? `?redirect=${encodeURIComponent(redirectUrl)}` : ''}`;
    if (typeof window !== 'undefined') {
      window.location.href = loginUrl;
    }
  }
};

// Functions helper matching base44.functions
const functionsHelper = {
  async invoke(functionName, args = {}) {
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase.functions.invoke(functionName, { body: args });
        if (!error && data) return { data };
      } catch (err) {
        console.warn(`Function invoke fallback for ${functionName}:`, err);
      }
    }

    // Local fallback handlers
    if (functionName === 'createSubscriptionCheckout') {
      const { platform, planId, billingCycle, successUrl } = args;
      const user = await authHelper.me();
      
      // Look up the plan
      const plans = getLocalStore('subscription_plans');
      const targetPlan = plans.find(p => p.plan_id === planId) || {
        name: 'Active Subscription',
        price_monthly: 79,
        price_annual: 790
      };

      const newSub = {
        id: `sub-${Date.now()}`,
        user_email: user?.email || 'demo_user@swapex.com',
        platform: platform || 'exchange',
        plan_id: planId,
        plan_name: targetPlan.name,
        status: 'active',
        billing_cycle: billingCycle || 'monthly',
        amount: billingCycle === 'annual' ? targetPlan.price_annual : targetPlan.price_monthly,
        currency: 'USD',
        current_period_start: new Date().toISOString(),
        current_period_end: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        cancel_at_period_end: false,
        card_brand: 'Visa',
        card_last4: '4242'
      };

      const subs = getLocalStore('subscriptions').filter(s => !(s.user_email === user?.email && s.platform === platform));
      subs.unshift(newSub);
      setLocalStore('subscriptions', subs);

      // Update active user profile
      if (platform === 'marketplace') {
        await authHelper.updateMe({ marketplace_membership_status: 'active', marketplace_plan: targetPlan.name });
      } else {
        await authHelper.updateMe({ membership_status: 'active', membership_plan: targetPlan.name });
      }

      return { data: { success: true, url: successUrl || `/SubscriptionSuccess?platform=${platform || 'exchange'}` } };
    }

    if (functionName === 'manageSubscription') {
      const { action, subscriptionId } = args;
      const subs = getLocalStore('subscriptions');

      if (action === 'cancel') {
        const updated = subs.map(s => s.id === subscriptionId ? { ...s, cancel_at_period_end: true, status: 'cancelled' } : s);
        setLocalStore('subscriptions', updated);
        return { data: { success: true, message: 'Subscription marked as cancelled at period end' } };
      }

      if (action === 'reactivate') {
        const updated = subs.map(s => s.id === subscriptionId ? { ...s, cancel_at_period_end: false, status: 'active' } : s);
        setLocalStore('subscriptions', updated);
        return { data: { success: true, message: 'Subscription reactivated' } };
      }

      if (action === 'get_portal_url') {
        return { data: { url: '/ManageSubscription' } };
      }
    }

    if (functionName === 'syncStripeSubscription') {
      return { data: { success: true, message: 'Subscription synchronized' } };
    }

    return { data: { success: true, message: `Handled ${functionName} locally`, args } };
  }
};

export const base44 = {
  auth: authHelper,
  entities: entitiesProxy,
  functions: functionsHelper,
  appLogs: {
    async logUserInApp(pageName) {
      return { success: true, pageName };
    }
  },
  analytics: {
    async trackEvent(eventName, data) {
      return { success: true, eventName, data };
    }
  },
  integrations: {
    Core: {
      async UploadFile({ file }) {
        return uploadFile(file);
      }
    }
  }
};
