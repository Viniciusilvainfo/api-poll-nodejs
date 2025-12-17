class Poll {
  constructor(id, title, createdById, visibility = 'PUBLIC', status = 'OPEN', description = null, endAt = null, expectedVotes = null, createdAt = new Date()) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.visibility = visibility;
    this.status = status;
    this.endAt = endAt;
    this.expectedVotes = expectedVotes;
    this.createdById = createdById;
    this.createdAt = createdAt;
  }

  isOpen() {
    return this.status === 'OPEN';
  }

  isPublic() {
    return this.visibility === 'PUBLIC';
  }

  canBeViewedBy(userId) {
    return this.isPublic() || this.createdById === userId;
  }

  canBeClosedBy(userId) {
    return this.createdById === userId && this.isOpen();
  }
}

module.exports = Poll;