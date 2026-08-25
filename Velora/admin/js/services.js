window.VeloraAdminServices = {
  getAll: () => window.Velora.getServices(),
  save: (service) => window.Velora.saveService(service),
  remove: (serviceId) => window.Velora.deleteService(serviceId)
};
