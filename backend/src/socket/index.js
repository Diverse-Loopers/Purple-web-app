const setupSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Customer joins order room for real-time updates
    socket.on('join_order', (orderId) => {
      socket.join(`order_${orderId}`);
      console.log(`User joined order room: order_${orderId}`);
    });

    // Agent joins their own room
    socket.on('join_agent', (agentId) => {
      socket.join(`agent_${agentId}`);
      console.log(`Agent joined room: agent_${agentId}`);
    });

    // Admin joins global room
    socket.on('join_admin', () => {
      socket.join('admin_room');
      console.log(`Admin joined admin room`);
    });

    // Agent sends location update
    socket.on('agent_location', ({ orderId, agentId, lat, lng }) => {
      // Broadcast to customer watching this order
      io.to(`order_${orderId}`).emit('location_update', { lat, lng, agentId });
      // Broadcast to admin
      io.to('admin_room').emit('agent_location_update', { orderId, agentId, lat, lng });
    });

    // Order status update (emitted by backend controllers)
    socket.on('disconnect', () => {
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  // Utility: emit to order room (used by controllers)
  io.emitOrderUpdate = (orderId, data) => {
    io.to(`order_${orderId}`).emit('order_update', data);
    io.to('admin_room').emit('order_update', { orderId, ...data });
  };

  // Utility: notify agent of new assignment
  io.notifyAgent = (agentId, data) => {
    io.to(`agent_${agentId}`).emit('new_order_assigned', data);
  };

  // Utility: notify admin of new order
  io.notifyAdmin = (data) => {
    io.to('admin_room').emit('new_order', data);
  };
};

module.exports = { setupSocket };
