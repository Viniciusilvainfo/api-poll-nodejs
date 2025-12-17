class UserRepository {
  constructor(prisma) {
    this.prisma = prisma;
  }

  async create(userData) {
    return await this.prisma.user.create({
      data: userData,
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true
      }
    });
  }

  async findByEmail(email) {
    return await this.prisma.user.findUnique({
      where: { email }
    });
  }

  async findById(id) {
    return await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        _count: {
          select: {
            polls: true,
            votes: true
          }
        }
      }
    });
  }
}

module.exports = UserRepository;