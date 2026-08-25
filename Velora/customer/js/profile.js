window.VeloraCustomerProfile = {
  get: () => window.Velora.currentUser("customer"),
  save(updates) {
    const user = window.Velora.currentUser("customer");
    return user ? window.Velora.updateUser(user.id, updates) : null;
  }
};
