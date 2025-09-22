const Joi = require('joi');
const { AppError } = require('../utils/errors');

const teamSchema = Joi.object({
  name: Joi.string().min(1).max(255).required(),
  color: Joi.string().pattern(/^#[0-9A-F]{6}$/i).required(),
  members: Joi.array().items(Joi.string()).default([]),
  order: Joi.number().integer().min(0).default(0)
});

const teamUpdateSchema = Joi.object({
  name: Joi.string().min(1).max(255),
  color: Joi.string().pattern(/^#[0-9A-F]{6}$/i),
  members: Joi.array().items(Joi.string()),
  order: Joi.number().integer().min(0)
});

const taskSchema = Joi.object({
  title: Joi.string().min(1).max(255).required(),
  why: Joi.string().min(1).required(),
  dependencies: Joi.array().items(Joi.string()).default([]),
  estimatedWeeks: Joi.number().integer().min(0).required(),
  teamId: Joi.string().uuid().allow(null).required(),
  order: Joi.number().integer().min(0).default(0),
  priority: Joi.string().valid('high', 'medium', 'low').required()
});

const taskUpdateSchema = Joi.object({
  title: Joi.string().min(1).max(255),
  why: Joi.string().min(1),
  dependencies: Joi.array().items(Joi.string()),
  estimatedWeeks: Joi.number().integer().min(0),
  teamId: Joi.string().uuid().allow(null),
  order: Joi.number().integer().min(0),
  priority: Joi.string().valid('high', 'medium', 'low')
});

const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body);
  if (error) {
    throw new AppError(error.details[0].message, 400);
  }
  req.body = value;
  next();
};

module.exports = {
  validateTeam: validate(teamSchema),
  validateTeamUpdate: validate(teamUpdateSchema),
  validateTask: validate(taskSchema),
  validateTaskUpdate: validate(taskUpdateSchema)
};
