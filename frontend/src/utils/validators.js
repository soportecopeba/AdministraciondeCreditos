export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validateRequired = (value) => {
  return value !== null && value !== undefined && value.toString().trim() !== '';
};

export const validateCreditCode = (code) => {
  return validateRequired(code) && code.length >= 3;
};

export const validateGPSAccuracy = (accuracy, maxAccuracy = 20) => {
  return accuracy <= maxAccuracy;
};

export const validateLoginForm = (username, password) => {
  const errors = {};

  if (!validateRequired(username)) {
    errors.username = 'El usuario es requerido';
  }

  if (!validateRequired(password)) {
    errors.password = 'La contraseña es requerida';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validatePaymentForm = (formData) => {
  const errors = {};

  if (!validateCreditCode(formData.creditCode)) {
    errors.creditCode = 'Código de crédito inválido';
  }

  if (!validateRequired(formData.paymentType)) {
    errors.paymentType = 'Tipo de cobro es requerido';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateLocationForm = (formData) => {
  const errors = {};

  if (!validateRequired(formData.type)) {
    errors.type = 'Tipo de ubicación es requerido';
  }

  if (!validateRequired(formData.clientCode)) {
    errors.clientCode = 'Cliente es requerido';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};
