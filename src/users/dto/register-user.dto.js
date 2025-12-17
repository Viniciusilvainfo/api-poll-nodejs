class RegisterUserDTO {
  constructor(name, email, password) {
    this.name = name;
    this.email = email;
    this.password = password;
  }

  validate() {
    const errors = [];

    if (!this.name || this.name.trim().length < 2) {
      errors.push('Nome deve ter pelo menos 2 caracteres');
    }

    if (!this.email || !this.email.includes('@')) {
      errors.push('Email inválido');
    }

    if (!this.password || this.password.length < 6) {
      errors.push('Senha deve ter pelo menos 6 caracteres');
    }

    if (errors.length > 0) {
      throw new Error(errors.join(', '));
    }
  }
}

module.exports = RegisterUserDTO;