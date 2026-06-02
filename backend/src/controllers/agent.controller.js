const { supabaseAdmin } = require('../supabase/client');

// GET /api/agent/orders — Agent's assigned orders
const getAgentOrders = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*, order_items(*)')
      .eq('agent_id', req.user.id)
      .in('status', ['pending', 'confirmed', 'preparing', 'picked_up', 'out_for_delivery'])
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Enrich with customer info
    const userIds = [...new Set((data || []).map(o => o.user_id).filter(Boolean))];
    let usersMap = {};
    if (userIds.length > 0) {
      const { data: users } = await supabaseAdmin
        .from('users')
        .select('id, name, phone, address')
        .in('id', userIds);
      (users || []).forEach(u => { usersMap[u.id] = u; });
    }

    const enriched = (data || []).map(o => ({ ...o, customer: usersMap[o.user_id] || null }));
    res.json({ orders: enriched });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch agent orders' });
  }
};

// GET /api/agent/history — Past deliveries
const getAgentHistory = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('agent_id', req.user.id)
      .in('status', ['delivered', 'cancelled'])
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Enrich with customer names
    const userIds = [...new Set((data || []).map(o => o.user_id).filter(Boolean))];
    let usersMap = {};
    if (userIds.length > 0) {
      const { data: users } = await supabaseAdmin
        .from('users')
        .select('id, name')
        .in('id', userIds);
      (users || []).forEach(u => { usersMap[u.id] = u; });
    }

    const enriched = (data || []).map(o => ({ ...o, customer: usersMap[o.user_id] || null }));
    res.json({ orders: enriched });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch history' });
  }
};

// GET /api/agent/earnings — Total and per-day earnings
const getEarnings = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('agent_earnings')
      .select('*, orders(id, total, created_at)')
      .eq('agent_id', req.user.id)
      .order('date', { ascending: false });

    if (error) throw error;

    const today = new Date().toISOString().split('T')[0];
    const total = data.reduce((sum, e) => sum + Number(e.amount), 0);
    const todayTotal = data
      .filter(e => e.date === today)
      .reduce((sum, e) => sum + Number(e.amount), 0);

    res.json({ earnings: data, total, today: todayTotal });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch earnings' });
  }
};

// GET /api/agent/active-order — Current active order
const getActiveOrder = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*, order_items(*)')
      .eq('agent_id', req.user.id)
      .in('status', ['confirmed', 'preparing', 'picked_up', 'out_for_delivery'])
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error) return res.json({ order: null });

    // Enrich with customer info
    if (data && data.user_id) {
      const { data: customer } = await supabaseAdmin
        .from('users')
        .select('name, phone, address')
        .eq('id', data.user_id)
        .single();
      data.customer = customer || null;
    }

    res.json({ order: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch active order' });
  }
};

module.exports = { getAgentOrders, getAgentHistory, getEarnings, getActiveOrder };
