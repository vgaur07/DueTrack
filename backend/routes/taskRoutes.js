// Import Express and grab its Router (a mini-app that groups related routes together)
const express = require('express');

// Import Mongoose — we need it to check whether an ID is valid
const mongoose = require('mongoose');

// Import our Task model (the blueprint for tasks in the database)
const Task = require('../models/Task');

// Create a Router. Every route we define here starts with whatever path
// the router gets attached to in server.js (e.g. "/api/tasks")
const router = express.Router();

// ---------------------------------------------------------------
// GET /  —  Fetch ALL tasks
// ---------------------------------------------------------------
// Example: GET /api/tasks
// Responds with the full task list, sorted by due date (earliest first)
router.get('/', async (req, res) => {
  try {
    // .find() with no filters returns every task in the database
    // .sort({ dueDate: 1 }) sorts ascending: 1 = smallest/earliest first
    const tasks = await Task.find().sort({ dueDate: 1 });

    res.json(tasks);
  } catch (err) {
    // Something unexpected went wrong (e.g. database unreachable)
    console.error('Error fetching tasks:', err);
    res.status(500).json({ message: 'Server error while fetching tasks' });
  }
});

// ---------------------------------------------------------------
// POST /  —  Create a new task
// ---------------------------------------------------------------
// Example: POST /api/tasks  with a JSON body like:
// { "title": "Pay electricity bill", "dueDate": "2026-01-31" }
router.post('/', async (req, res) => {
  try {
    // Task.create() saves a new task built from the JSON the client sent.
    // Mongoose checks it against the schema rules (required, enum, etc.).
    const task = await Task.create(req.body);

    // 201 = "Created" — the standard success code for making something new
    res.status(201).json(task);
  } catch (err) {
    // A ValidationError means the data broke a schema rule
    // (e.g. missing title, or priority: "hige" instead of "High")
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }

    // Anything else is unexpected — a server problem
    console.error('Error creating task:', err);
    res.status(500).json({ message: 'Server error while creating task' });
  }
});

// ---------------------------------------------------------------
// PUT /:id  —  Update an existing task
// ---------------------------------------------------------------
// Example: PUT /api/tasks/6838abcd1234ef567890abcd
// The ":id" part is a placeholder — Express puts its actual value in req.params.id
router.put('/:id', async (req, res) => {
  try {
    // Step 1: make sure the ID is a valid MongoDB ID.
    // If not, Mongoose would throw a confusing "CastError", so we catch it early.
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid task ID' });
    }

    // Step 2: find the task and update it in one go.
    //   req.body        — the fields the client wants to change
    //   { new: true }   — respond with the UPDATED task (not the old one)
    //   runValidators: true — re-check the schema rules on update too
    const task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    // findByIdAndUpdate returns null when nothing matched that ID
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json(task);
  } catch (err) {
    // The updated data broke a schema rule (e.g. status: "done")
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }

    console.error('Error updating task:', err);
    res.status(500).json({ message: 'Server error while updating task' });
  }
});

// ---------------------------------------------------------------
// DELETE /:id  —  Delete an existing task
// ---------------------------------------------------------------
// Example: DELETE /api/tasks/6838abcd1234ef567890abcd
router.delete('/:id', async (req, res) => {
  try {
    // Same ID check as in PUT — reject junk IDs with 400 right away
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid task ID' });
    }

    // Find the task with that ID and remove it from the database
    const task = await Task.findByIdAndDelete(req.params.id);

    // Nothing matched that ID — it's already gone (or never existed)
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.json({ message: 'Task deleted', task });
  } catch (err) {
    console.error('Error deleting task:', err);
    res.status(500).json({ message: 'Server error while deleting task' });
  }
});

// Make the router available to server.js
module.exports = router;
