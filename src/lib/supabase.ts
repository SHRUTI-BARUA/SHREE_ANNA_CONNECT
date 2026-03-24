import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const STORAGE_KEY = 'shree_anna_mock_data';
const AUTH_KEY = 'shree_anna_session';

const loadData = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {
      profiles: [{ id: 'mock-user', coins: 1000, contact_person_name: 'Demo User', profile_type: null }],
      products: [
        { id: '1', title: 'Organic Ragi', price_per_kg: 35, available_quantity_kg: 1000, minimum_order_kg: 10, millet_type: 'Ragi', location_district: 'Bengaluru', organic_certified: true, seller_id: 'mock-user', is_active: true },
        { id: '2', title: 'Premium Jowar', price_per_kg: 28, available_quantity_kg: 2000, seller_id: 'mock-user', is_active: true },
        { id: '3', title: 'Pearl Millet', price_per_kg: 40, available_quantity_kg: 500, minimum_order_kg: 5, millet_type: 'Pearl Millet', location_district: 'Mysuru', organic_certified: false, seller_id: 'mock-user', is_active: true },
      ],
      'user_wallet': [{ id: 'mock-user', coins: 1000 }],
      orders: [],
      prebookings: [],
      product_reviews: [{ id: 'r1', product_id: '1', rating: 4.5, comment: 'Great quality!', created_at: '2024-01-01', profiles: [{ contact_person_name: 'Demo User' }] }],
    };
  } catch {
    return { profiles: [], products: [] };
  }
};

const saveData = (data: any) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch { }
};

const isMock = !supabaseUrl || !supabaseAnonKey || supabaseAnonKey.includes('dummy');

let supabase: any;

if (isMock) {
  console.log('✅ Shree Anna: Using PERSISTENT Mock Supabase (data saved in localStorage)');

  const mockData = loadData();

  class MockBuilder {
    table: string;
    action: string;
    filters: any[];
    modifiers: any[];
    payload: any;

    constructor(table: string) {
      this.table = table;
      this.action = 'select';
      this.filters = [];
      this.modifiers = [];
      this.payload = null;
    }

    select(columns?: string) { this.action = 'select'; return this; }
    insert(payload: any) { this.action = 'insert'; this.payload = payload; return this; }
    update(payload: any) { this.action = 'update'; this.payload = payload; return this; }
    upsert(payload: any) { this.action = 'upsert'; this.payload = payload; return this; }
    delete() { this.action = 'delete'; return this; }

    eq(column: string, value: any) { this.filters.push({ type: 'eq', column, value }); return this; }
    neq(column: string, value: any) { this.filters.push({ type: 'neq', column, value }); return this; }
    order(column: string, options: any) { this.modifiers.push({ type: 'order', column, options: options || {} }); return this; }
    single() { this.modifiers.push({ type: 'single' }); return this; }
    maybeSingle() { this.modifiers.push({ type: 'maybeSingle' }); return this; }

    async execute() {
      await new Promise(r => setTimeout(r, 50)); // simulate network delay
      let tableData = mockData[this.table] || [];

      let filteredData = [...tableData];
      for (const f of this.filters) {
        if (f.type === 'eq') filteredData = filteredData.filter(r => r[f.column] === f.value);
        if (f.type === 'neq') filteredData = filteredData.filter(r => r[f.column] !== f.value);
      }

      if (this.action === 'select') {
        let result = filteredData;
        const orderMod = this.modifiers.find(m => m.type === 'order');
        if (orderMod) {
          const { column, options: { ascending = true } } = orderMod;
          result.sort((a, b) => {
            if (a[column] < b[column]) return ascending ? -1 : 1;
            if (a[column] > b[column]) return ascending ? 1 : -1;
            return 0;
          });
        }

        if (this.modifiers.some(m => m.type === 'single')) {
          if (result.length === 0) return { data: null, error: { message: 'Row not found', code: 'PGRST116' } };
          if (result.length > 1) return { data: null, error: { message: 'Multiple rows', code: 'PGRST116' } };
          return { data: result[0], error: null };
        }
        if (this.modifiers.some(m => m.type === 'maybeSingle')) {
          if (result.length > 1) return { data: null, error: { message: 'Multiple rows', code: 'PGRST116' } };
          return { data: result[0] || null, error: null };
        }
        return { data: result, error: null };
      }

      if (this.action === 'insert') {
        const items = Array.isArray(this.payload) ? this.payload : [this.payload];
        const newItems = items.map(item => ({ ...item, id: item.id || 'mock-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9) }));
        mockData[this.table] = [...(mockData[this.table] || []), ...newItems];
        saveData(mockData);
        return { data: Array.isArray(this.payload) ? newItems : newItems[0], error: null };
      }

      if (this.action === 'update') {
        const idsToUpdate = new Set(filteredData.map((r: any) => r.id));
        let updatedItems: any[] = [];
        mockData[this.table] = (mockData[this.table] || []).map((row: any) => {
          if (idsToUpdate.has(row.id)) {
            const newRow = { ...row, ...this.payload };
            updatedItems.push(newRow);
            return newRow;
          }
          return row;
        });
        saveData(mockData);
        if (this.modifiers.some(m => m.type === 'single') || this.modifiers.some(m => m.type === 'maybeSingle')) {
          return { data: updatedItems[0] || null, error: null };
        }
        return { data: updatedItems, error: null };
      }

      if (this.action === 'delete') {
        const idsToDelete = new Set(filteredData.map((r: any) => r.id));
        mockData[this.table] = (mockData[this.table] || []).filter((row: any) => !idsToDelete.has(row.id));
        saveData(mockData);
        return { data: null, error: null };
      }

      if (this.action === 'upsert') {
        const items = Array.isArray(this.payload) ? this.payload : [this.payload];
        let upsertedItems: any[] = [];
        items.forEach(item => {
          const idx = (mockData[this.table] || []).findIndex((r: any) => r.id === item.id);
          if (idx !== -1) {
            mockData[this.table][idx] = { ...mockData[this.table][idx], ...item };
            upsertedItems.push(mockData[this.table][idx]);
          } else {
            const newItem = { ...item, id: item.id || 'mock-' + Date.now() + '-' + Math.random().toString(36).substring(2, 9) };
            mockData[this.table] = [...(mockData[this.table] || []), newItem];
            upsertedItems.push(newItem);
          }
        });
        saveData(mockData);
        return { data: Array.isArray(this.payload) ? upsertedItems : upsertedItems[0], error: null };
      }

      return { data: null, error: { message: 'Unsupported action' } };
    }

    then(onfulfilled?: any, onrejected?: any) {
      return this.execute().then(onfulfilled, onrejected);
    }

    catch(onrejected?: any) {
      return this.execute().catch(onrejected);
    }

    finally(onfinally?: any) {
      return this.execute().finally(onfinally);
    }
  }

  supabase = {
    auth: {
      signInWithPassword: async ({ email, password }: any) => {
        const userId = 'mock-user';
        const session = { user: { id: userId, email }, access_token: 'mock-token' };
        localStorage.setItem(AUTH_KEY, JSON.stringify(session));
        return { data: { session, user: session.user }, error: null };
      },
      signUp: async ({ email, password }: any) => {
        const userId = 'mock-user';
        const session = { user: { id: userId, email }, access_token: 'mock-token' };
        localStorage.setItem(AUTH_KEY, JSON.stringify(session));
        return { data: { session, user: session.user }, error: null };
      },
      signInWithOtp: async () => ({ error: null }),
      verifyOtp: async ({ phone }: any) => {
        const userId = 'mock-user';
        const session = { user: { id: userId, phone_number: phone }, access_token: 'mock-token' };
        localStorage.setItem(AUTH_KEY, JSON.stringify(session));
        return { data: { session, user: session.user }, error: null };
      },
      signOut: async () => {
        localStorage.removeItem(AUTH_KEY);
        return { error: null };
      },
      getUser: async () => {
        const sessionStr = localStorage.getItem(AUTH_KEY);
        const session = sessionStr ? JSON.parse(sessionStr) : null;
        return { data: { user: session?.user || null }, error: null };
      },
      getSession: async () => {
        const sessionStr = localStorage.getItem(AUTH_KEY);
        const session = sessionStr ? JSON.parse(sessionStr) : null;
        return { data: { session }, error: null };
      },
      onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => { } } }, error: null }),
    },
    from: (table: string) => new MockBuilder(table),
    rpc: async () => ({ data: { success: true }, error: null }),
  };
} else {
  supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}

export { supabase };
