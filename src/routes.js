const express = require('express');

module.exports = (app, userController, pollController, voteController, authMiddleware) => {
  app.post('/auth/register', (req, res) => userController.register(req, res));
  app.post('/auth/login', (req, res) => userController.login(req, res));
  
  app.get('/auth/profile', authMiddleware, (req, res) => userController.getProfile(req, res));
  
  app.post('/polls', authMiddleware, (req, res) => pollController.create(req, res));
  app.get('/polls', authMiddleware, (req, res) => pollController.list(req, res));
  app.get('/polls/:pollId', authMiddleware, (req, res) => pollController.get(req, res));
  app.post('/polls/:pollId/close', authMiddleware, (req, res) => pollController.close(req, res));
  
  app.post('/polls/:pollId/votes', authMiddleware, (req, res) => voteController.vote(req, res));
  app.get('/polls/:pollId/results', authMiddleware, (req, res) => voteController.getResults(req, res));
  
  app.get('/me/polls/created', authMiddleware, (req, res) => pollController.getUserPolls(req, res));
  app.get('/me/polls/voted', authMiddleware, (req, res) => voteController.getUserVotedPolls(req, res));
};