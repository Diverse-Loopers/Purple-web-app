const { supabaseAdmin } = require('../supabase/client');

// POST /api/orders — Place a new order
const placeOrder = async (req, res) => {
  try {
    const { items, delivery_address, delivery_lat, delivery_lng, coupon_code, notes, payment_method } = req.body;
    const user_id = req.user.id;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Cart is empty' });
    }

    // Validate products and calculate subtotal
    const productIds = items.map((i) => i.product_id);
    const { data: products, error: prodErr } = await supabaseAdmin
      .from('products')
      .select('id, name, price, image_url, stock')
      .in('id', productIds)
      .eq('is_active', true);

    if (prodErr) throw prodErr;

    let subtotal = 0;
    const orderItems = items.map((item) => {
      const p = products.find((pd) => pd.id === item.product_id);
      if (!p) throw new Error(`Product ${item.product_id} not found`);
      if (p.stock < item.qty) throw new Error(`Insufficient stock for ${p.name}`);
      const total_price = p.price * item.qty;
      subtotal += total_price;
      return { product_id: p.id, product_name: p.name, product_image: p.image_url, qty: item.qty, unit_price: p.price, total_price };
    });

    // Apply coupon
    let discount = 0;
    let coupon_id = null;
    if (coupon_code) {
      const { data: coupon } = await supabaseAdmin
        .from('coupons')
        .select('*')
        .eq('code', coupon_code.toUpperCase())
        .eq('is_active', true)
        .single();

      if (coupon && subtotal >= coupon.min_order && (!coupon.expires_at || new Date(coupon.expires_at) > new Date())) {
        if (coupon.discount_type === 'flat') discount = coupon.discount_value;
        else discount = Math.min((subtotal * coupon.discount_value) / 100, coupon.max_discount || Infinity);
        coupon_id = coupon.id;
      }
    }

    const delivery_fee = 20;
    const total = Math.max(subtotal - discount + delivery_fee, 0);

    // Create order
    const orderData = { user_id, coupon_id, subtotal, discount, delivery_fee, total, delivery_address, delivery_lat, delivery_lng, notes, status: 'pending' };

    // Try inserting with payment_method first; if column doesn't exist, retry without it
    let order, orderErr;
    if (payment_method) orderData.payment_method = payment_method;

    const insertResult = await supabaseAdmin
      .from('orders')
      .insert(orderData)
      .select()
      .single();

    if (insertResult.error && payment_method && insertResult.error.message?.includes('payment_method')) {
      // Column doesn't exist, retry without it
      delete orderData.payment_method;
      const retryResult = await supabaseAdmin
        .from('orders')
        .insert(orderData)
        .select()
        .single();
      order = retryResult.data;
      orderErr = retryResult.error;
    } else {
      order = insertResult.data;
      orderErr = insertResult.error;
    }

    if (orderErr) throw orderErr;

    // Insert order items
    const itemsWithOrderId = orderItems.map((item) => ({ ...item, order_id: order.id }));
    const { error: itemsErr } = await supabaseAdmin.from('order_items').insert(itemsWithOrderId);
    if (itemsErr) throw itemsErr;

    // Reduce stock
    for (const item of items) {
      const p = products.find((pd) => pd.id === item.product_id);
      await supabaseAdmin.from('products').update({ stock: p.stock - item.qty }).eq('id', item.product_id);
    }

    // Notify admin via socket
    if (req.io) req.io.notifyAdmin({ order, itemCount: items.length });

    res.status(201).json({ order, message: 'Order placed successfully' });
  } catch (err) {
    console.error('Place order error:', err);
    res.status(500).json({ error: err.message || 'Failed to place order' });
  }
};

// GET /api/orders — Customer: own orders
const getMyOrders = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*, order_items(*)')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ orders: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

// GET /api/orders/:id
const getOrder = async (req, res) => {
  try {
    // First fetch the order with items (no risky FK joins)
    const { data, error } = await supabaseAdmin
      .from('orders')
      .select('*, order_items(*)')
      .eq('id', req.params.id)
      .single();

    if (error || !data) return res.status(404).json({ error: 'Order not found' });

    // Check access: own order, admin, or assigned agent
    const userId = req.user.id;
    const role = req.user.role;
    if (role === 'customer' && data.user_id !== userId) {
      return res.status(403).json({ error: 'Not your order' });
    }
    if (role === 'agent' && data.agent_id !== userId) {
      return res.status(403).json({ error: 'Not your assigned order' });
    }

    // Separately fetch customer info
    if (data.user_id) {
      const { data: customer } = await supabaseAdmin
        .from('users')
        .select('name, phone, address')
        .eq('id', data.user_id)
        .single();
      data.customer = customer || null;
    }

    // Separately fetch agent info if assigned
    if (data.agent_id) {
      const { data: agent } = await supabaseAdmin
        .from('users')
        .select('name, phone')
        .eq('id', data.agent_id)
        .single();
      data.agent = agent || null;
    }

    res.json({ order: data });
  } catch (err) {
    console.error('Get order error:', err);
    res.status(500).json({ error: 'Failed to fetch order' });
  }
};

// PATCH /api/orders/:id/status (admin/agent)
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'preparing', 'picked_up', 'out_for_delivery', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const updateData = { status, updated_at: new Date() };
    if (status === 'delivered') updateData.actual_delivery_at = new Date();

    const { data, error } = await supabaseAdmin
      .from('orders')
      .update(updateData)
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;

    // Auto-generate OTP when order goes out for delivery
    if (status === 'out_for_delivery') {
      try {
        const bcrypt = require('bcryptjs');
        const otp = String(Math.floor(1000 + Math.random() * 9000));
        const otp_hash = await bcrypt.hash(otp, 10);
        const expires_at = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

        await supabaseAdmin
          .from('otp_verifications')
          .upsert(
            { order_id: req.params.id, otp_hash, otp_plain: otp, expires_at, is_used: false },
            { onConflict: 'order_id' }
          );

        console.log(`📲 OTP generated for order ${req.params.id}: ${otp}`);
      } catch (otpErr) {
        console.error('OTP generation error (non-fatal):', otpErr);
      }
    }

    // Emit real-time update
    if (req.io) req.io.emitOrderUpdate(req.params.id, { status, order: data });

    res.json({ order: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update order status' });
  }
};

// GET /api/orders/admin/all (admin)
const getAllOrders = async (req, res) => {
  try {
    const { status, limit = 50, offset = 0 } = req.query;
    let query = supabaseAdmin
      .from('orders')
      .select('*, order_items(qty)')
      .order('created_at', { ascending: false })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    if (status) query = query.eq('status', status);

    const { data, error } = await query;
    if (error) throw error;

    // Fetch user info separately to avoid FK join issues
    const userIds = [...new Set((data || []).map(o => o.user_id).filter(Boolean))];
    let usersMap = {};
    if (userIds.length > 0) {
      const { data: users } = await supabaseAdmin
        .from('users')
        .select('id, name, phone')
        .in('id', userIds);
      (users || []).forEach(u => { usersMap[u.id] = u; });
    }

    // Attach customer info to each order
    const enrichedOrders = (data || []).map(o => ({
      ...o,
      customer: usersMap[o.user_id] || null,
    }));

    res.json({ orders: enrichedOrders });
  } catch (err) {
    console.error('Get all orders error:', err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

// POST /api/orders/:id/assign (admin — assign agent)
const assignAgent = async (req, res) => {
  try {
    const { agent_id } = req.body;

    const { data, error } = await supabaseAdmin
      .from('orders')
      .update({ agent_id, status: 'confirmed', updated_at: new Date() })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) throw error;

    // Notify agent
    if (req.io) req.io.notifyAgent(agent_id, { order: data });

    res.json({ order: data, message: 'Agent assigned' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to assign agent' });
  }
};

module.exports = { placeOrder, getMyOrders, getOrder, updateOrderStatus, getAllOrders, assignAgent };
