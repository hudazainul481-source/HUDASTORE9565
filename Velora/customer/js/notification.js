window.VeloraCustomerNotifications = {
  getAll() {
    const user = window.Velora.currentUser("customer");
    return user ? window.Velora.getNotifications("customer", user.id) : [];
  }
};
