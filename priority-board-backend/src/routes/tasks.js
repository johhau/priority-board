const express = require('express');
const Task = require('../models/Task');
const { validateTask, validateTaskUpdate } = require('../middleware/validation');
const { asyncHandler, AppError } = require('../utils/errors');

const router = express.Router();

// GET /api/tasks
router.get('/', asyncHandler(async (req, res) => {
  const tasks = await Task.findAll();
  res.json(tasks);
}));

// POST /api/tasks
router.post('/', validateTask, asyncHandler(async (req, res) => {
  const task = await Task.create(req.body);
  res.status(201).json(task);
}));

// PUT /api/tasks/:id
router.put('/:id', validateTaskUpdate, asyncHandler(async (req, res) => {
  const task = await Task.update(req.params.id, req.body);
  if (!task) {
    throw new AppError('Task not found', 404);
  }
  res.json(task);
}));

// DELETE /api/tasks/:id
router.delete('/:id', asyncHandler(async (req, res) => {
  const deleted = await Task.delete(req.params.id);
  if (!deleted) {
    throw new AppError('Task not found', 404);
  }
  res.status(204).send();
}));

// PATCH /api/tasks/:id/order
router.patch('/:id/order', asyncHandler(async (req, res) => {
  const { order, teamId } = req.body;
  
  if (typeof order !== 'number') {
    throw new AppError('Order must be a number', 400);
  }

  const updateData = { order };
  if (teamId !== undefined) {
    updateData.teamId = teamId;
  }

  const task = await Task.update(req.params.id, updateData);
  if (!task) {
    throw new AppError('Task not found', 404);
  }
  res.json(task);
}));

module.exports = router;
