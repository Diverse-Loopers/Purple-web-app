const bcrypt = require('bcryptjs');
const { supabaseAdmin } = require('../supabase/client');

// POST /api/otp/generate/:orderId
const generateOTP = async (req, res) => {
  try {
    const { orderId } = req.params;

    // Verify order exists and is out for delivery
    const { data: order, error: orderErr } = await supabaseAdmin
      .from('orders')
      .select('id, status, user_id')
      .eq('id', orderId)
      .single();

    if (orderErr || !order) return res.status(404).json({ error: 'Order not found' });
    if (order.status !== 'out_for_delivery' && order.status !== 'picked_up') {
      return res.status(400).json({ error: 'OTP can only be generated when order is out for delivery' });
    }

    // Generate 4-digit OTP
    const otp = String(Math.floor(1000 + Math.random() * 9000));
    const otp_hash = await bcrypt.hash(otp, 10);
    const expires_at = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes

    // Upsert OTP
    const { error: otpErr } = await supabaseAdmin
      .from('otp_verifications')
      .upsert({ order_id: orderId, otp_hash, otp_plain: otp, expires_at, is_used: false }, { onConflict: 'order_id' });

    if (otpErr) throw otpErr;

    // Return OTP to customer in plain text (in real app → SMS)
    res.json({ otp, expires_at, message: 'OTP generated. Share this with your delivery agent.' });
  } catch (err) {
    console.error('Generate OTP error:', err);
    res.status(500).json({ error: 'Failed to generate OTP' });
  }
};

// POST /api/otp/verify/:orderId (agent)
const verifyOTP = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { otp } = req.body;

    if (!otp) return res.status(400).json({ error: 'OTP is required' });

    const { data: otpRecord, error } = await supabaseAdmin
      .from('otp_verifications')
      .select('*')
      .eq('order_id', orderId)
      .single();

    if (error || !otpRecord) return res.status(404).json({ error: 'OTP not found' });
    if (otpRecord.is_used) return res.status(400).json({ error: 'OTP already used' });
    if (new Date(otpRecord.expires_at) < new Date()) return res.status(400).json({ error: 'OTP expired' });

    const valid = await bcrypt.compare(otp, otpRecord.otp_hash);
    if (!valid) return res.status(400).json({ error: 'Invalid OTP' });

    // Mark OTP as used
    await supabaseAdmin.from('otp_verifications').update({ is_used: true }).eq('order_id', orderId);

    // Mark order as delivered
    const { data: updatedOrder } = await supabaseAdmin
      .from('orders')
      .update({ status: 'delivered', actual_delivery_at: new Date(), updated_at: new Date() })
      .eq('id', orderId)
      .select()
      .single();

    // Add agent earnings
    if (req.user?.role === 'agent') {
      await supabaseAdmin.from('agent_earnings').insert({
        agent_id: req.user.id,
        order_id: orderId,
        amount: 30,
        date: new Date().toISOString().split('T')[0],
      });
    }

    // Emit real-time
    if (req.io) req.io.emitOrderUpdate(orderId, { status: 'delivered', order: updatedOrder });

    res.json({ success: true, message: 'Order delivered successfully!' });
  } catch (err) {
    console.error('Verify OTP error:', err);
    res.status(500).json({ error: 'OTP verification failed' });
  }
};

// GET /api/otp/:orderId — Get OTP for customer
const getOTP = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('otp_verifications')
      .select('otp_plain, expires_at, is_used')
      .eq('order_id', req.params.orderId)
      .single();

    if (error || !data) return res.status(404).json({ error: 'OTP not generated yet' });
    res.json({ otp: data.otp_plain, expires_at: data.expires_at, is_used: data.is_used });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch OTP' });
  }
};

module.exports = { generateOTP, verifyOTP, getOTP };
