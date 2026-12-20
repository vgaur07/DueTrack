
import { useState, useEffect } from "react";
import "./App.css";

const initialForm = {
  title: "",
  description: "",
  dueDate: "",
  category: "Other",
  priority: "Medium",
  status: "Pending",
};

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/tasks");

        if (!response.ok) {
          throw new Error("Could not fetch tasks");
        }

        const data = await response.json();
        setTasks(data);
      } catch (err) {
        setError("Unable to load tasks. Please check the backend server.");
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleEdit = (task) => {
    setEditingId(task._id);

    setFormData({
      title: task.title,
      description: task.description || "",
      dueDate: task.dueDate.slice(0, 10),
      category: task.category,
      priority: task.priority,
      status: task.status,
    });

    setShowForm(true);
    setError("");
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this task?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/tasks/${id}`,
        { method: "DELETE" }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not delete task");
      }

      setTasks((previousTasks) =>
        previousTasks.filter((task) => task._id !== id)
      );

      if (editingId === id) {
        setEditingId(null);
        setFormData(initialForm);
        setShowForm(false);
      }

      setError("");
    } catch (err) {
      setError(err.message || "Unable to delete task.");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const url = editingId
        ? `http://localhost:5000/api/tasks/${editingId}`
        : "http://localhost:5000/api/tasks";

      const response = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const savedTask = await response.json();

      if (!response.ok) {
        throw new Error(savedTask.message || "Could not save task");
      }

      if (editingId) {
        setTasks((previousTasks) =>
          previousTasks.map((task) =>
            task._id === editingId ? savedTask : task
          )
        );
      } else {
        setTasks((previousTasks) => [...previousTasks, savedTask]);
      }

      setFormData(initialForm);
      setEditingId(null);
      setShowForm(false);
    } catch (err) {
      setError(err.message || "Something went wrong while saving the task.");
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData(initialForm);
    setError("");
  };

  const totalTasks = tasks.length;

  const pendingTasks = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const overdueTasks = tasks.filter(
    (task) =>
      task.status !== "Completed" &&
      new Date(task.dueDate) < new Date(new Date().toDateString())
  ).length;

  return (
    <div className="app">
      <header className="dashboard-header">
        <div className="header-inner">
          <div>
            <h1>DueTrack</h1>
            <p>Task & Deadline Management</p>
          </div>
          <span className="header-label">My Workspace</span>
        </div>
      </header>

      <main className="dashboard-content">
        <section className="welcome-section">
          <div>
            <h2>Overview</h2>
            <p>Keep track of your tasks and upcoming deadlines.</p>
          </div>
        </section>

        <section className="summary-cards">
          <article className="card">
            <p>Total Tasks</p>
            <h2>{totalTasks}</h2>
          </article>

          <article className="card">
            <p>Pending</p>
            <h2>{pendingTasks}</h2>
          </article>

          <article className="card">
            <p>Completed</p>
            <h2>{completedTasks}</h2>
          </article>

          <article className="card">
            <p>Overdue</p>
            <h2>{overdueTasks}</h2>
          </article>
        </section>

        <section className="task-list">
          <div className="task-list-head">
            <div>
              <h2>Tasks</h2>
              <p>Your current tasks and deadlines</p>
            </div>

            <button
              className="add-task-btn"
              type="button"
              onClick={() => {
                if (showForm) {
                  handleCancel();
                } else {
                  setShowForm(true);
                  setEditingId(null);
                  setFormData(initialForm);
                  setError("");
                }
              }}
            >
              {showForm ? "Cancel" : "+ Add Task"}
            </button>
          </div>

          {showForm && (
            <form className="task-form" onSubmit={handleSubmit}>
              <h3>{editingId ? "Edit Task" : "Create New Task"}</h3>

              <label>Task Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter task title"
                required
              />

              <label>Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter task description"
              />

              <label>Due Date</label>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
                required
              />

              <label>Category</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                <option value="Work">Work</option>
                <option value="Personal">Personal</option>
                <option value="Projects">Projects</option>
                <option value="Other">Other</option>
              </select>

              <label>Priority</label>
              <select
                name="priority"
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>

              <label>Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>

              <button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Task"
                    : "Save Task"}
              </button>
            </form>
          )}

          {error && <p className="empty-message">{error}</p>}

          {loading && <p>Loading tasks...</p>}

          {!loading && tasks.length === 0 && (
            <p className="empty-message">
              No tasks available. Add your first task.
            </p>
          )}

          {!loading && (
            <div className="task-items">
              {tasks.map((task) => (
                <article className="task-item" key={task._id}>
                  <div className="task-info">
                    <h3>{task.title}</h3>
                    <p>
                      Due: {new Date(task.dueDate).toLocaleDateString()}
                      <span className="task-category">{task.category}</span>
                    </p>
                  </div>

                  <div className="task-actions">
                    <div className="task-labels">
                      <span
                        className={`status ${task.status.toLowerCase().replace(" ", "-")}`}
                      >
                        {task.status}
                      </span>
                      <span className={`priority ${task.priority.toLowerCase()}`}>
                        {task.priority}
                      </span>
                    </div>

                    <button
                      type="button"
                      className="edit-btn"
                      onClick={() => handleEdit(task)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className="delete-btn"
                      onClick={() => handleDelete(task._id)}
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default App;