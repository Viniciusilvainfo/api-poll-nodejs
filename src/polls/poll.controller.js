class PollController {
  constructor(pollService) {
    this.pollService = pollService;
  }

  async create(req, res) {
    try {
      const poll = await this.pollService.create({
        ...req.body,
        createdById: req.user.id
      });
      res.status(201).json(poll);
    } catch (error) {
      if (error.message.includes('obrigatório') || error.message.includes('inválido')) {
        return res.status(400).json({ error: error.message });
      }
      console.error('Erro ao criar enquete:', error);
      res.status(500).json({ error: 'Erro ao criar enquete' });
    }
  }

  async list(req, res) {
    try {
      const result = await this.pollService.list({
        userId: req.user.id,
        ...req.query
      });
      res.json(result);
    } catch (error) {
      console.error('Erro ao listar enquetes:', error);
      res.status(500).json({ error: 'Erro ao listar enquetes' });
    }
  }

  async get(req, res) {
    try {
      const poll = await this.pollService.getById(
        req.params.pollId,
        req.user.id
      );
      res.json(poll);
    } catch (error) {
      if (error.message === 'Enquete não encontrada') {
        return res.status(404).json({ error: error.message });
      }
      if (error.message === 'Acesso não autorizado') {
        return res.status(403).json({ error: error.message });
      }
      console.error('Erro ao buscar enquete:', error);
      res.status(500).json({ error: 'Erro ao buscar enquete' });
    }
  }

  async close(req, res) {
    try {
      const result = await this.pollService.close(
        req.params.pollId,
        req.user.id
      );
      res.json(result);
    } catch (error) {
      if (error.message === 'Enquete não encontrada') {
        return res.status(404).json({ error: error.message });
      }
      if (error.message === 'Apenas o criador pode encerrar a enquete') {
        return res.status(403).json({ error: error.message });
      }
      console.error('Erro ao encerrar enquete:', error);
      res.status(500).json({ error: 'Erro ao encerrar enquete' });
    }
  }

  async getUserPolls(req, res) {
    try {
      const polls = await this.pollService.getUserPolls(req.user.id);
      res.json(polls);
    } catch (error) {
      console.error('Erro ao buscar enquetes do usuário:', error);
      res.status(500).json({ error: 'Erro ao buscar enquetes do usuário' });
    }
  }
}

module.exports = PollController;