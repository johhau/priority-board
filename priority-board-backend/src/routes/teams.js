const express = require('express');
const Team = require('../models/Team');
const { validateTeam, validateTeamUpdate } = require('../middleware/validation');
const { asyncHandler, AppError } = require('../utils/errors');

const router = express.Router();

// GET /api/teams
router.get('/', asyncHandler(async (req, res) => {
  const teams = await Team.findAll();
  res.json(teams);
}));

// POST /api/teams
router.post('/', validateTeam, asyncHandler(async (req, res) => {
  const team = await Team.create(req.body);
  res.status(201).json(team);
}));

// PUT /api/teams/:id
router.put('/:id', validateTeamUpdate, asyncHandler(async (req, res) => {
  const team = await Team.update(req.params.id, req.body);
  if (!team) {
    throw new AppError('Team not found', 404);
  }
  res.json(team);
}));

// DELETE /api/teams/:id
router.delete('/:id', asyncHandler(async (req, res) => {
  const deleted = await Team.delete(req.params.id);
  if (!deleted) {
    throw new AppError('Team not found', 404);
  }
  res.status(204).send();
}));

// PATCH /api/teams/:id/order
router.patch('/:id/order', asyncHandler(async (req, res) => {
  const { order } = req.body;
  
  if (typeof order !== 'number') {
    throw new AppError('Order must be a number', 400);
  }

  const team = await Team.update(req.params.id, { order });
  if (!team) {
    throw new AppError('Team not found', 404);
  }
  res.json(team);
}));

module.exports = router;
