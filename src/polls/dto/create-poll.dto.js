class CreatePollDTO {
  constructor(title, description, visibility, endAt, expectedVotes, options, categories, createdById) {
    this.title = title;
    this.description = description;
    this.visibility = visibility || 'PUBLIC';
    this.endAt = endAt ? new Date(endAt) : null;
    this.expectedVotes = expectedVotes;
    this.options = options || [];
    this.categories = categories || [];
    this.createdById = createdById;
  }

  validate() {
    const errors = [];

    if (!this.title || this.title.trim().length < 3) {
      errors.push('Título deve ter pelo menos 3 caracteres');
    }

    if (!this.options || this.options.length < 2) {
      errors.push('Pelo menos 2 opções são obrigatórias');
    }

    if (this.visibility !== 'PUBLIC' && this.visibility !== 'PRIVATE') {
      errors.push('Visibilidade deve ser PUBLIC ou PRIVATE');
    }

    if (this.endAt && new Date(this.endAt) <= new Date()) {
      errors.push('Data de término deve ser futura');
    }

    if (errors.length > 0) {
      throw new Error(errors.join(', '));
    }
  }
}

module.exports = CreatePollDTO;