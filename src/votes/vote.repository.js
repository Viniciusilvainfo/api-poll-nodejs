class VoteRepository {
  constructor(prisma) {
    this.prisma = prisma;
  }

  async create(voteData) {
    return await this.prisma.$transaction(async (prisma) => {
      const vote = await prisma.vote.create({
        data: {
          userId: voteData.userId,
          optionId: voteData.optionId,
          pollId: voteData.pollId
        }
      });

      await prisma.option.update({
        where: { id: voteData.optionId },
        data: {
          votes: { increment: 1 }
        }
      });

      return vote;
    });
  }

  async findByUserAndPoll(userId, pollId) {
    return await this.prisma.vote.findFirst({
      where: {
        userId,
        pollId
      }
    });
  }

  async findPollVotes(pollId) {
    const poll = await this.prisma.poll.findUnique({
      where: { id: pollId },
      include: {
        options: {
          select: {
            id: true,
            text: true,
            votes: true,
            order: true
          },
          orderBy: { order: 'asc' }
        },
        votes: {
          select: { id: true }
        }
      }
    });

    if (!poll) return null;

    const totalVotes = poll.options.reduce((sum, opt) => sum + opt.votes, 0);

    return {
      poll,
      totalVotes,
      results: poll.options.map(option => ({
        id: option.id,
        text: option.text,
        votes: option.votes,
        percentage: totalVotes > 0 
          ? ((option.votes / totalVotes) * 100).toFixed(2)
          : 0
      }))
    };
  }

  async findUserVotedPolls(userId) {
    return await this.prisma.poll.findMany({
      where: {
        votes: {
          some: { userId }
        }
      },
      include: {
        options: {
          select: {
            id: true,
            text: true
          }
        },
        votes: {
          where: { userId },
          select: {
            optionId: true,
            votedAt: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }
}

module.exports = VoteRepository;