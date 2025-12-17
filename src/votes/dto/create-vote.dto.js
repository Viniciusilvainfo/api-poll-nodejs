class CreateVoteDTO {
  constructor(userId, pollId, optionId) {
    this.userId = userId;
    this.pollId = pollId;
    this.optionId = optionId;
  }

  validate() {
    if (!this.userId || !this.pollId || !this.optionId) {
      throw new Error('Todos os campos do voto são obrigatórios');
    }
  }
}

module.exports = CreateVoteDTO;