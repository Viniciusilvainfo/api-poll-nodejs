class Vote {
  constructor(id, userId, pollId, optionId, votedAt = new Date()) {
    this.id = id;
    this.userId = userId;
    this.pollId = pollId;
    this.optionId = optionId;
    this.votedAt = votedAt;
  }
}

module.exports = Vote;