class LoginUserDTO {
  constructor(email, password) {
    this.email = email;
    this.password = password;
  }

  validate() {
    if (!this.email || !this.password) {
      throw new Error('Email e senha são obrigatórios');
    }
  }
}

module.exports = LoginUserDTO;