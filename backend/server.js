// Load environment variables from the .env file into process.env
require('dotenv').config();

// Import the libraries we need
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

// Import our task routes (the mini-router with GET/POST/PUT/DELETE for tasks)
const taskRoutes = require('./routes/taskRoutes');

// Create the Express application
const app = express();

// ---- Middleware ----
// CORS lets a browser frontend (running on a different port) call this API
app.use(cors());

// express.json() lets the server read JSON from request bodies
app.use(express.json());

// ---- Routes ----
// Simple health-check route for the API root
app.get('/', (req, res) => {
  res.json({ status: 'ok', 'message': 'DueTrack API is running' });
});

// Plug the task router in. Every route defined inside taskRoutes.js
// now lives under the /api/tasks prefix:
//   GET    /api/tasks        — fetch all tasks
//   POST   /api/tasks        — create a task
//   PUT    /api/tasks/:id    — update a task
//   DELETE /api/tasks/:id    — delete a task
app.use('/api/tasks', taskRoutes);

// ---- Start-up ----
const PORT = process.env.PORT || 5000;

// Connect to MongoDB first; only start the server if the connection succeeds
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err);
    process.exit(1);
  });
