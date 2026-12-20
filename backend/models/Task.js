// Import Mongoose (the library that talks to MongoDB)
const mongoose = require('mongoose');

// A Schema is a blueprint: it describes what a "task" looks like in the database
const taskSchema = new mongoose.Schema({
  // The task's name — e.g. "Pay electricity bill"
  // required: true means a task cannot be saved without a title
  // trim: true removes accidental spaces at the start/end, e.g. "  Pay bill  " -> "Pay bill"
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
  },

  // Extra details about the task — optional
  // If the user doesn't send one, it becomes an empty string ''
  description: {
    type: String,
    default: '',
  },

  // When the task is due — a task without a deadline makes no sense, so it's required
  dueDate: {
    type: Date,
    required: [true, 'Due date is required'],
  },

  // A folder the task belongs to
  // enum means ONLY these four values are accepted — anything else is rejected with the message below
  category: {
    type: String,
    enum: ['Work', 'Personal', 'Projects', 'Other'],
    default: 'Other',
  },

  // How urgent the task is
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium',
  },

  // Where the task stands
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Completed'],
    default: 'Pending',
  },

  // Timestamp: Mongoose fills this in automatically when a task is created.
  // We never send it ourselves — Date.now is the current moment.
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Turn the blueprint into a model we can use to create, read, update and delete tasks.
// 'Task' is the name — MongoDB will store documents in a collection called "tasks".
const Task = mongoose.model('Task', taskSchema);

// Make the model available to other files (e.g. our future routes)
module.exports = Task;
