const express = require('express');
const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const JwtUtil = require('./shared/utils/jwt.util');
const BcryptUtil = require('./shared/utils/bcrypt.util');
const authMiddleware = require('./shared/middleware/auth.middleware');

const UserRepository = require('./users/user.repository');
const PollRepository = require('./polls/poll.repository');
const VoteRepository = require('./votes/vote.repository');

const UserService = require('./users/user.service');
const PollService = require('./polls/poll.service');
const VoteService = require('./votes/vote.service');

const UserController = require('./users/user.controller');
const PollController = require('./polls/poll.controller');
const VoteController = require('./votes/vote.controller');

const setupRoutes = require('./routes');

class App {
  constructor() {
    this.app = express();
    this.prisma = new PrismaClient();
    this.setupDependencies();
    this.setupMiddleware();
    this.setupRoutes();
  }

  setupDependencies() {
    this.jwtUtil = new JwtUtil();
    this.bcryptUtil = new BcryptUtil();

    this.userRepository = new UserRepository(this.prisma);
    this.pollRepository = new PollRepository(this.prisma);
    this.voteRepository = new VoteRepository(this.prisma);

    this.userService = new UserService(
      this.userRepository,
      this.bcryptUtil,
      this.jwtUtil
    );
    
    this.pollService = new PollService(
      this.pollRepository,
      this.voteRepository
    );
    
    this.voteService = new VoteService(
      this.voteRepository,
      this.pollRepository
    );

    this.userController = new UserController(this.userService);
    this.pollController = new PollController(this.pollService);
    this.voteController = new VoteController(this.voteService);
  }

  setupMiddleware() {
    this.app.use(express.json());

    this.app.use((req, res, next) => {
      req.prisma = this.prisma;
      req.repositories = {
        user: this.userRepository,
        poll: this.pollRepository,
        vote: this.voteRepository
      };
      req.services = {
        user: this.userService,
        poll: this.pollService,
        vote: this.voteService
      };
      next();
    });
  }

  setupRoutes() {
    setupRoutes(
      this.app,
      this.userController,
      this.pollController,
      this.voteController,
      authMiddleware
    );
  }

  start(port) {
    this.app.listen(port, () => {
      console.log(`Servidor rodando na porta ${port}`);
    });
  }

  async close() {
    await this.prisma.$disconnect();
  }
}

module.exports = App;