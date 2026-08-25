window.VeloraCustomerOrders = {
  create: (payload) => window.Velora.createOrder(payload),
  calculatePrice: (service, distance) => window.Velora.calculatePrice(service, distance)
};
