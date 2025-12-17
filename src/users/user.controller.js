class UserController {
  constructor(userService) {
    this.userService = userService;
  }

  async register(req, res) {
    try {
      const result = await this.userService.register(req.body);
      res.status(201).json(result);
    } catch (error) {
      if (error.message.includes('Email já cadastrado')) {
        return res.status(400).json({ error: error.message });
      }
      if (error.message.includes('obrigatório') || error.message.includes('inválido')) {
        return res.status(400).json({ error: error.message });
      }
      console.error('Erro no registro:', error);
      res.status(500).json({ error: 'Erro no servidor' });
    }
  }

  async login(req, res) {
    try {
      const result = await this.userService.login(req.body);
      res.json(result);
    } catch (error) {
      if (error.message === 'Credenciais inválidas') {
        return res.status(401).json({ error: error.message });
      }
      console.error('Erro no login:', error);
      res.status(500).json({ error: 'Erro no servidor' });
    }
  }

  async getProfile(req, res) {
    try {
      const user = await this.userService.getProfile(req.user.id);
      res.json(user);
    } catch (error) {
      console.error('Erro ao buscar perfil:', error);
      res.status(500).json({ error: 'Erro no servidor' });
    }
  }
}

module.exports = UserController;