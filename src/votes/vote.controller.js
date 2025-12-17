class VoteController {
  constructor(voteService) {
    this.voteService = voteService;
  }

  async vote(req, res) {
    try {
      const result = await this.voteService.create({
        userId: req.user.id,
        pollId: req.params.pollId,
        optionId: req.body.optionId
      });
      res.json(result);
    } catch (error) {
      if (error.message === 'Enquete não encontrada') {
        return res.status(404).json({ error: error.message });
      }
      if (error.message.includes('já votou') || 
          error.message.includes('não está aberta') ||
          error.message.includes('Opção inválida')) {
        return res.status(400).json({ error: error.message });
      }
      console.error('Erro ao votar:', error);
      res.status(500).json({ error: 'Erro ao registrar voto' });
    }
  }

  async getResults(req, res) {
    try {
      const results = await this.voteService.getResults(
        req.params.pollId,
        req.user.id
      );
      res.json(results);
    } catch (error) {
      if (error.message === 'Enquete não encontrada') {
        return res.status(404).json({ error: error.message });
      }
      if (error.message === 'Apenas o criador pode ver resultados desta enquete') {
        return res.status(403).json({ error: error.message });
      }
      console.error('Erro ao buscar resultados:', error);
      res.status(500).json({ error: 'Erro ao buscar resultados' });
    }
  }

  async getUserVotedPolls(req, res) {
    try {
      const polls = await this.voteService.getUserVotedPolls(req.user.id);
      res.json(polls);
    } catch (error) {
      console.error('Erro ao buscar enquetes votadas:', error);
      res.status(500).json({ error: 'Erro ao buscar enquetes votadas' });
    }
  }
}

module.exports = VoteController;