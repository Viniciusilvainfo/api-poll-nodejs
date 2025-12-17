const Poll = require('./poll.entity');
const CreatePollDTO = require('./dto/create-poll.dto');

class PollService {
  constructor(pollRepository, voteRepository) {
    this.pollRepository = pollRepository;
    this.voteRepository = voteRepository;
  }

  async create(createPollData) {
    const dto = new CreatePollDTO(
      createPollData.title,
      createPollData.description,
      createPollData.visibility,
      createPollData.endAt,
      createPollData.expectedVotes,
      createPollData.options,
      createPollData.categories,
      createPollData.createdById
    );

    dto.validate();

    const poll = await this.pollRepository.create(dto);
    return poll;
  }

  async list(filters) {
    const { polls, total } = await this.pollRepository.findMany(filters);

    const pollsWithVoteStatus = await Promise.all(
      polls.map(async (poll) => {
        const userVote = await this.voteRepository.findByUserAndPoll(
          filters.userId,
          poll.id
        );

        return {
          ...poll,
          hasVoted: !!userVote,
          userVoteId: userVote?.optionId
        };
      })
    );

    return {
      polls: pollsWithVoteStatus,
      page: parseInt(filters.page),
      limit: parseInt(filters.limit),
      total,
      totalPages: Math.ceil(total / filters.limit)
    };
  }

  async getById(pollId, userId) {
    const poll = await this.pollRepository.findById(pollId);
    if (!poll) {
      throw new Error('Enquete não encontrada');
    }

    const pollEntity = new Poll(
      poll.id,
      poll.title,
      poll.createdById,
      poll.visibility,
      poll.status,
      poll.description,
      poll.endAt,
      poll.expectedVotes,
      poll.createdAt
    );

    if (!pollEntity.canBeViewedBy(userId)) {
      throw new Error('Acesso não autorizado');
    }

    const userVote = await this.voteRepository.findByUserAndPoll(userId, pollId);

    return {
      ...poll,
      hasVoted: !!userVote,
      userVoteId: userVote?.optionId
    };
  }

  async close(pollId, userId) {
    const poll = await this.pollRepository.findById(pollId);
    if (!poll) {
      throw new Error('Enquete não encontrada');
    }

    const pollEntity = new Poll(
      poll.id,
      poll.title,
      poll.createdById,
      poll.visibility,
      poll.status,
      poll.description,
      poll.endAt,
      poll.expectedVotes,
      poll.createdAt
    );

    if (!pollEntity.canBeClosedBy(userId)) {
      throw new Error('Apenas o criador pode encerrar a enquete');
    }

    const updatedPoll = await this.pollRepository.updateStatus(pollId, 'CLOSED');
    return {
      message: 'Enquete encerrada com sucesso',
      poll: updatedPoll
    };
  }

  async getUserPolls(userId) {
    return await this.pollRepository.findUserPolls(userId);
  }
}

module.exports = PollService;