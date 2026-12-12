const express = require('express');
const { v4: uuidv4 } = require('uuid');

const router = express.Router();

const ALLOWED_STATES = ['todo', 'doing', 'done'];

/** In-memory "database" */
let todos = [
  {
    id: uuidv4(),
    title: 'Study REST APIs',
    description: 'Read a dissertation by Roy Fielding',
    state: 'todo',
    dueDate: null,
    createdAt: Date.now(),
    updatedAt: Date.now()
  }
];

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function validateState(state) {
  return ALLOWED_STATES.includes(state);
}

/**
 * POST /todos — create a todo
 * 201 Created with createdAt and updatedAt
 * 400 Bad Request if body/title/state invalid
 */
router.post('/', (req, res) => {
  if (!isPlainObject(req.body) || Object.keys(req.body).length === 0) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Request body must be a non-empty JSON object'
    });
  }

  const { title, description, state, dueDate } = req.body;

  if (title === undefined || title === null || String(title).trim() === '') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Field "title" is required and must be a non-empty string'
    });
  }

  if (typeof title !== 'string') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Field "title" must be a string'
    });
  }

  const resolvedState = state === undefined ? 'todo' : state;
  if (!validateState(resolvedState)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: `Field "state" must be one of: ${ALLOWED_STATES.join(', ')}`
    });
  }

  if (description !== undefined && description !== null && typeof description !== 'string') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Field "description" must be a string'
    });
  }

  const now = Date.now();
  const newTodo = {
    id: uuidv4(),
    title: title.trim(),
    description: description === undefined || description === null ? '' : description,
    state: resolvedState,
    dueDate: dueDate === undefined ? null : dueDate,
    createdAt: now,
    updatedAt: now
  };

  todos.push(newTodo);
  return res.status(201).json(newTodo);
});

/**
 * GET /todos — list todos
 * Optional filter: ?state=todo|doing|done
 * 400 if state query is invalid
 */
router.get('/', (req, res) => {
  const { state } = req.query;

  if (state !== undefined) {
    if (!validateState(state)) {
      return res.status(400).json({
        error: 'Bad Request',
        message: `Query "state" must be one of: ${ALLOWED_STATES.join(', ')}`
      });
    }
    return res.status(200).json(todos.filter((item) => item.state === state));
  }

  return res.status(200).json(todos);
});

/**
 * GET /todos/:id — get one todo
 * 404 if not found
 */
router.get('/:id', (req, res) => {
  const todo = todos.find((item) => item.id === req.params.id);

  if (!todo) {
    return res.status(404).json({
      error: 'Not Found',
      message: `Todo with id "${req.params.id}" was not found`
    });
  }

  return res.status(200).json(todo);
});

/**
 * PUT /todos/:id — update a todo
 * 200 with full updated object
 * 400 if body/state/title invalid
 * 404 if not found
 */
router.put('/:id', (req, res) => {
  const { id } = req.params;

  if (!isPlainObject(req.body) || Object.keys(req.body).length === 0) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Request body must be a non-empty JSON object with fields to update'
    });
  }

  const index = todos.findIndex((item) => item.id === id);
  if (index === -1) {
    return res.status(404).json({
      error: 'Not Found',
      message: `Todo with id "${id}" was not found`
    });
  }

  const updates = { ...req.body };
  delete updates.id;
  delete updates.createdAt;

  if (updates.title !== undefined) {
    if (typeof updates.title !== 'string' || updates.title.trim() === '') {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Field "title" must be a non-empty string'
      });
    }
    updates.title = updates.title.trim();
  }

  if (updates.state !== undefined && !validateState(updates.state)) {
    return res.status(400).json({
      error: 'Bad Request',
      message: `Field "state" must be one of: ${ALLOWED_STATES.join(', ')}`
    });
  }

  if (
    updates.description !== undefined &&
    updates.description !== null &&
    typeof updates.description !== 'string'
  ) {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Field "description" must be a string'
    });
  }

  const updated = {
    ...todos[index],
    ...updates,
    updatedAt: Date.now()
  };

  todos[index] = updated;
  return res.status(200).json(updated);
});

/**
 * DELETE /todos/:id
 * 204 No Content on success
 * 404 if not found
 */
router.delete('/:id', (req, res) => {
  const index = todos.findIndex((item) => item.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({
      error: 'Not Found',
      message: `Todo with id "${req.params.id}" was not found`
    });
  }

  todos.splice(index, 1);
  return res.status(204).send();
});

module.exports = router;
