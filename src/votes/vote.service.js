const Vote = require('./vote.entity');
const CreateVoteDTO = require('./dto/create-vote.dto');

class VoteService {
  constructor(voteRepository, pollRepository) {
    this.voteRepository = voteRepository;
    this.pollRepository = pollRepository;
  }

  async create(voteData) {
    const dto = new CreateVoteDTO(
      voteData.userId,
      voteData.pollId,
      voteData.optionId
    );
    dto.validate();

    const poll = await this.pollRepository.findById(voteData.pollId);
    if (!poll) {
      throw new Error('Enquete não encontrada');
    }

    if (poll.status !== 'OPEN') {
      throw new Error('Enquete não está aberta para votação');
    }

    const optionExists = poll.options.some(option => option.id === voteData.optionId);
    if (!optionExists) {
      throw new Error('Opção inválida');
    }

    const existingVote = await this.voteRepository.findByUserAndPoll(
      voteData.userId,
      voteData.pollId
    );
    
    if (existingVote) {
      throw new Error('Você já votou nesta enquete');
    }

    const vote = await this.voteRepository.create(dto);

    if (poll.expectedVotes) {
      const updatedPoll = await this.pollRepository.findById(voteData.pollId);
      const totalVotes = updatedPoll.options.reduce((sum, opt) => sum + opt.votes, 0);
      
      if (totalVotes >= poll.expectedVotes) {
        await this.pollRepository.updateStatus(voteData.pollId, 'CLOSED');
      }
    }

    return {
      message: 'Voto registrado com sucesso!',
      voteId: vote.id
    };
  }

  async getResults(pollId, userId) {
    const poll = await this.pollRepository.findById(pollId);
    if (!poll) {
      throw new Error('Enquete não encontrada');
    }

    const pollEntity = {
      visibility: poll.visibility,
      createdById: poll.createdById
    };

    if (pollEntity.visibility === 'PRIVATE' && pollEntity.createdById !== userId) {
      throw new Error('Apenas o criador pode ver resultados desta enquete');
    }

    const results = await this.voteRepository.findPollVotes(pollId);

    return {
      pollId: poll.id,
      title: poll.title,
      description: poll.description,
      totalVotes: results.totalVotes,
      options: results.results,
      status: poll.status,
      visibility: poll.visibility
    };
  }

  async getUserVotedPolls(userId) {
    const polls = await this.voteRepository.findUserVotedPolls(userId);
    
    return polls.map(poll => {
      const vote = poll.votes[0];
      const option = poll.options.find(o => o.id === vote.optionId);
      
      return {
        pollId: poll.id,
        title: poll.title,
        description: poll.description,
        votedAt: vote.votedAt,
        optionChosen: option?.text || 'Opção não encontrada',
        pollStatus: poll.status
      };
    });
  }
}

module.exports = VoteService;