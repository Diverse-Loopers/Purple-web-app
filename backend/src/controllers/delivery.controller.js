const { supabaseAdmin } = require('../supabase/client');

// POST /api/delivery/update-location (agent)
const updateLocation = async (req, res) => {
  try {
    const { order_id, lat, lng } = req.body;
    const agent_id = req.user.id;

    const { error } = await supabaseAdmin
      .from('delivery_tracking')
      .upsert({ order_id, agent_id, lat, lng, updated_at: new Date() }, { onConflict: 'order_id' });

    if (error) throw error;

    // Emit real-time location to customer and admin
    if (req.io) {
      req.io.to(`order_${order_id}`).emit('location_update', { lat, lng, agent_id });
      req.io.to('admin_room').emit('agent_location_update', { order_id, agent_id, lat, lng });
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update location' });
  }
};

// GET /api/delivery/track/:orderId (customer)
const getTrackingInfo = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('delivery_tracking')
      .select('*')
      .eq('order_id', req.params.orderId)
      .single();

    if (error) return res.status(404).json({ error: 'Tracking info not found' });

    // Fetch agent info separately
    if (data.agent_id) {
      const { data: agent } = await supabaseAdmin
        .from('users')
        .select('name, phone')
        .eq('id', data.agent_id)
        .single();
      data.agent = agent || null;
    }

    res.json({ tracking: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch tracking info' });
  }
};

// GET /api/delivery/agents (admin)
const getAgents = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('users')
      .select('id, name, phone, is_active')
      .eq('role', 'agent')
      .eq('is_active', true);

    if (error) throw error;
    res.json({ agents: data });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch agents' });
  }
};

module.exports = { updateLocation, getTrackingInfo, getAgents };
