window.VeloraValidation = {
  email(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
  },
  phone(value) {
    return /^[0-9+\-\s]{8,18}$/.test(String(value || "").trim());
  },
  required(value) {
    return String(value == null ? "" : value).trim().length > 0;
  },
  password(value) {
    return String(value || "").length >= 6;
  }
};
