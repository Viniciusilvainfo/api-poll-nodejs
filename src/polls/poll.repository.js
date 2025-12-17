class PollRepository {
  constructor(prisma) {
    this.prisma = prisma;
  }

  async create(pollData) {
    return await this.prisma.poll.create({
      data: {
        title: pollData.title,
        description: pollData.description,
        visibility: pollData.visibility,
        endAt: pollData.endAt,
        expectedVotes: pollData.expectedVotes,
        createdById: pollData.createdById,
        options: {
          create: pollData.options.map((option, index) => ({
            text: option.text,
            order: index
          }))
        },
        categories: {
          create: pollData.categories.map(category => ({
            name: category.toLowerCase()
          }))
        }
      },
      include: {
        options: {
          select: {
            id: true,
            text: true,
            order: true,
            votes: true
          },
          orderBy: { order: 'asc' }
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        categories: {
          select: {
            id: true,
            name: true
          }
        }
      }
    });
  }

  async findById(id) {
    return await this.prisma.poll.findUnique({
      where: { id },
      include: {
        options: {
          select: {
            id: true,
            text: true,
            order: true,
            votes: true
          },
          orderBy: { order: 'asc' }
        },
        createdBy: {
          select: {
            id: true,
            name: true,
            email: true
          }
        },
        _count: {
          select: {
            votes: true
          }
        }
      }
    });
  }

  async findMany(filters) {
    const { userId, category, status, page = 1, limit = 10 } = filters;
    const skip = (page - 1) * limit;

    const where = {
      OR: [
        { visibility: 'PUBLIC' },
        { createdById: userId }
      ]
    };

    if (category) {
      where.categories = {
        some: {
          name: {
            contains: category
          }
        }
      };
    }

    if (status) {
      where.status = status;
    }

    const [polls, total] = await Promise.all([
      this.prisma.poll.findMany({
        where,
        include: {
          options: {
            select: {
              id: true,
              text: true,
              order: true,
              votes: true
            },
            orderBy: { order: 'asc' }
          },
          createdBy: {
            select: {
              id: true,
              name: true
            }
          },
          categories: {
            select: {
              id: true,
              name: true
            }
          },
          _count: {
            select: {
              votes: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      this.prisma.poll.count({ where })
    ]);

    return { polls, total };
  }

  async updateStatus(pollId, status) {
    return await this.prisma.poll.update({
      where: { id: pollId },
      data: { status },
      include: {
        options: {
          select: {
            id: true,
            text: true,
            votes: true
          }
        }
      }
    });
  }

  async findUserPolls(userId) {
    return await this.prisma.poll.findMany({
      where: { createdById: userId },
      include: {
        options: {
          select: {
            id: true,
            text: true,
            votes: true,
            order: true
          }
        },
        _count: {
          select: {
            votes: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
  }
}

module.exports = PollRepository;