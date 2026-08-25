window.VeloraCustomerHistory = {
  getForCurrentUser() {
    const user = window.Velora.currentUser("customer");
    return user ? window.Velora.getOrders(user.id) : [];
  }
};
