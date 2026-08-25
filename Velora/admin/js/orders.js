window.VeloraAdminOrders = {
  getAll: () => window.Velora.getOrders(),
  updateStatus: (orderId, status) => window.Velora.updateOrderStatus(orderId, status)
};
