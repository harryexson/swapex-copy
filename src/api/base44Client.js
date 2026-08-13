import { supabase } from './supabaseClient';

// Helper to convert PascalCase entities to snake_case table names
const entityToTable = (entityName) => {
  if (entityName === 'User') return 'profiles';
  return entityName.replace(/([A-Z])/g, '_$1').toLowerCase().replace(/^_/, '');
};

const createEntityHelper = (entityName) => {
  const tableName = entityToTable(entityName);
  return {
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

    async filter(filters = {}, sort) {
      let query = supabase.from(tableName).select('*');
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null && value !== '') {
          // If the filter key is 'id' and we are checking for matches, or simple equals
          query = query.eq(key, value);
        }
      });
      if (sort) {
        const desc = sort.startsWith('-');
        const column = desc ? sort.slice(1) : sort;
        query = query.order(column, { ascending: !desc });
      }
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    },

    async create(data) {
      const { data: created, error } = await supabase
        .from(tableName)
        .insert(data)
        .select()
        .single();
      if (error) throw error;
      return created;
    },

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

    async delete(id) {
      const { error } = await supabase
        .from(tableName)
        .delete()
        .eq('id', id);
      if (error) throw error;
    },

    async get(id) {
      const { data, error } = await supabase
        .from(tableName)
        .select('*')
        .eq('id', id)
        .single();
      if (error) {
        if (error.code === 'PGRST116') return null;
        throw error;
      }
      return data;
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
  const fileExt = file.name.split('.').pop();
  const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
  const filePath = `public/${fileName}`;

  const { data, error } = await supabase.storage
    .from('uploads')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    console.error('Upload error:', error);
    throw error;
  }

  const { data: urlData } = supabase.storage
    .from('uploads')
    .getPublicUrl(filePath);

  return { file_url: urlData.publicUrl };
};

// Auth helper matching old base44.auth
const authHelper = {
  async me() {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError || !session?.user) return null;
    const user = session.user;

    // Load profile
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError && profileError.code !== 'PGRST116') {
      console.error('Profile load error:', profileError);
    }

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
  },

  async updateMe(data) {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('Not authenticated');

    const { data: updated, error } = await supabase
      .from('profiles')
      .update(data)
      .eq('id', user.id)
      .select()
      .single();

    if (error) throw error;
    return updated;
  },

  async logout(redirectUrl) {
    await supabase.auth.signOut();
    if (redirectUrl) {
      window.location.href = redirectUrl;
    } else {
      window.location.href = '/Login';
    }
  },

  redirectToLogin(redirectUrl) {
    const loginUrl = `/Login${redirectUrl ? `?redirect=${encodeURIComponent(redirectUrl)}` : ''}`;
    window.location.href = loginUrl;
  }
};

// Functions helper matching base44.functions
const functionsHelper = {
  async invoke(functionName, args = {}) {
    const { data, error } = await supabase.functions.invoke(functionName, {
      body: args
    });
    if (error) throw error;
    return { data };
  }
};

export const base44 = {
  auth: authHelper,
  entities: entitiesProxy,
  functions: functionsHelper,
  integrations: {
    Core: {
      async UploadFile({ file }) {
        return uploadFile(file);
      }
    }
  }
};
