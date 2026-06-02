const { supabaseAdmin } = require('../supabase/client');
const { v4: uuidv4 } = require('uuid');

// POST /api/payments/create-order — Create payment order (Dummy mode)
const createPaymentOrder = async (req, res) => {
  try {
    const { order_id } = req.body;

    const { data: order, error } = await supabaseAdmin
      .from('orders')
      .select('id, total')
      .eq('id', order_id)
      .single();

    if (error || !order) return res.status(404).json({ error: 'Order not found' });

    // DUMMY Razorpay order (mock response)
    const dummyRazorpayOrder = {
      id: `order_dummy_${uuidv4().split('-')[0]}`,
      entity: 'order',
      amount: Math.round(order.total * 100), // paise
      amount_paid: 0,
      amount_due: Math.round(order.total * 100),
      currency: 'INR',
      receipt: `receipt_${order_id}`,
      status: 'created',
    };

    // Save payment record
    await supabaseAdmin.from('payments').insert({
      order_id,
      razorpay_order_id: dummyRazorpayOrder.id,
      amount: order.total,
      status: 'pending',
    });

    res.json({
      razorpay_order: dummyRazorpayOrder,
      key_id: process.env.RAZORPAY_KEY_ID,
      amount: dummyRazorpayOrder.amount,
      currency: 'INR',
      isDummy: true,
    });
  } catch (err) {
    console.error('Create payment error:', err);
    res.status(500).json({ error: 'Failed to create payment order' });
  }
};

// POST /api/payments/verify — Verify payment (Dummy mode: always succeeds)
const verifyPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, order_id } = req.body;

    // Dummy: mark payment as paid
    const dummyPaymentId = razorpay_payment_id || `pay_dummy_${uuidv4().split('-')[0]}`;

    const { error: payErr } = await supabaseAdmin
      .from('payments')
      .update({
        razorpay_payment_id: dummyPaymentId,
        status: 'paid',
        updated_at: new Date(),
      })
      .eq('razorpay_order_id', razorpay_order_id);

    if (payErr) throw payErr;

    // Update order status to confirmed
    const { data: updatedOrder, error: orderErr } = await supabaseAdmin
      .from('orders')
      .update({ status: 'confirmed', updated_at: new Date() })
      .eq('id', order_id)
      .select()
      .single();

    if (orderErr) throw orderErr;

    // Notify admin
    if (req.io) {
      req.io.notifyAdmin({ type: 'payment_received', order: updatedOrder });
      req.io.emitOrderUpdate(order_id, { status: 'confirmed', order: updatedOrder });
    }

    res.json({ success: true, payment_id: dummyPaymentId, message: 'Payment successful' });
  } catch (err) {
    console.error('Verify payment error:', err);
    res.status(500).json({ error: 'Payment verification failed' });
  }
};

// GET /api/payments/order/:orderId
const getPaymentByOrder = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('payments')
      .select('*')
      .eq('order_id', req.params.orderId)
      .single();

    if (error) return res.status(404).json({ error: 'Payment not found' });
    res.json({ payment: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch payment' });
  }
};

// GET /api/payments/admin/all (admin)
const getAllPayments = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('payments')
      .select('*, orders(id, total, status, user_id)')
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Enrich with user names
    const userIds = [...new Set((data || []).map(p => p.orders?.user_id).filter(Boolean))];
    let usersMap = {};
    if (userIds.length > 0) {
      const { data: users } = await supabaseAdmin
        .from('users')
        .select('id, name')
        .in('id', userIds);
      (users || []).forEach(u => { usersMap[u.id] = u; });
    }

    const enriched = (data || []).map(p => ({
      ...p,
      orders: p.orders ? { ...p.orders, customer: usersMap[p.orders.user_id] || null } : null,
    }));

    res.json({ payments: enriched });
  } catch (err) {
    console.error('Get payments error:', err);
    res.status(500).json({ error: 'Failed to fetch payments' });
  }
};

module.exports = { createPaymentOrder, verifyPayment, getPaymentByOrder, getAllPayments };
