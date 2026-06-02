const { supabaseAdmin } = require('../supabase/client');

// GET /api/admin/dashboard — Stats overview
const getDashboardStats = async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const [ordersRes, revenueRes, agentsRes, pendingOrdersRes] = await Promise.all([
      supabaseAdmin.from('orders').select('id, total, status, created_at', { count: 'exact' }),
      supabaseAdmin.from('payments').select('amount').eq('status', 'paid'),
      supabaseAdmin.from('users').select('id', { count: 'exact' }).eq('role', 'agent').eq('is_active', true),
      supabaseAdmin.from('orders').select('id', { count: 'exact' }).eq('status', 'pending'),
    ]);

    const totalRevenue = (revenueRes.data || []).reduce((sum, p) => sum + Number(p.amount), 0);
    const todayOrders = (ordersRes.data || []).filter((o) => o.created_at?.startsWith(today));
    const todayRevenue = todayOrders.reduce((sum, o) => sum + Number(o.total), 0);

    const statusCounts = {};
    (ordersRes.data || []).forEach((o) => {
      statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
    });

    res.json({
      stats: {
        totalOrders: ordersRes.count || 0,
        todayOrders: todayOrders.length,
        totalRevenue,
        todayRevenue,
        activeAgents: agentsRes.count || 0,
        pendingOrders: pendingOrdersRes.count || 0,
        statusCounts,
      },
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
};

// GET /api/admin/analytics — Revenue chart data (last 7 days)
const getAnalytics = async (req, res) => {
  try {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      days.push(d.toISOString().split('T')[0]);
    }

    const { data: orders } = await supabaseAdmin
      .from('orders')
      .select('total, created_at, status')
      .gte('created_at', days[0] + 'T00:00:00Z');

    const chartData = days.map((day) => {
      const dayOrders = (orders || []).filter((o) => o.created_at?.startsWith(day));
      return {
        date: day,
        orders: dayOrders.length,
        revenue: dayOrders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + Number(o.total), 0),
      };
    });

    // Top products
    const { data: topProducts } = await supabaseAdmin
      .from('order_items')
      .select('product_name, qty')
      .order('qty', { ascending: false })
      .limit(5);

    res.json({ chartData, topProducts: topProducts || [] });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
};

// POST /api/admin/coupons
const createCoupon = async (req, res) => {
  try {
    const { code, discount_type, discount_value, min_order, max_discount, max_uses, expires_at } = req.body;
    const { data, error } = await supabaseAdmin
      .from('coupons')
      .insert({ code: code.toUpperCase(), discount_type, discount_value, min_order, max_discount, max_uses, expires_at })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ coupon: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create coupon' });
  }
};

// GET /api/admin/coupons
const getCoupons = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('coupons').select('*').order('created_at', { ascending: false });
    if (error) throw error;
    res.json({ coupons: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch coupons' });
  }
};

// PATCH /api/admin/coupons/:id/toggle
const toggleCoupon = async (req, res) => {
  try {
    const { data: current } = await supabaseAdmin.from('coupons').select('is_active').eq('id', req.params.id).single();
    const { data, error } = await supabaseAdmin
      .from('coupons')
      .update({ is_active: !current?.is_active })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;
    res.json({ coupon: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle coupon' });
  }
};

// POST /api/admin/banners
const createBanner = async (req, res) => {
  try {
    const { title, image_url, link, sort_order } = req.body;
    const { data, error } = await supabaseAdmin
      .from('banners')
      .insert({ title, image_url, link, sort_order })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json({ banner: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create banner' });
  }
};

// GET /api/admin/banners
const getBanners = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin.from('banners').select('*').order('sort_order');
    if (error) throw error;
    res.json({ banners: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch banners' });
  }
};

// GET /api/admin/users
const getAllUsers = async (req, res) => {
  try {
    const { role } = req.query;
    let query = supabaseAdmin.from('users').select('id, name, email, phone, role, is_active, created_at').order('created_at', { ascending: false });
    if (role) query = query.eq('role', role);
    const { data, error } = await query;
    if (error) throw error;
    res.json({ users: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

module.exports = { getDashboardStats, getAnalytics, createCoupon, getCoupons, toggleCoupon, createBanner, getBanners, getAllUsers };
