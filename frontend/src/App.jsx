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

// Check whether a task is overdue
function isOverdue(task) {
  if (task.status === "Completed") {
    return false;
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const dueDate = new Date(task.dueDate);
  dueDate.setHours(0, 0, 0, 0);

  return dueDate < today;
}

function CustomDropdown({ name, value, options, onChange }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="custom-dropdown">
      <button
        type="button"
        className="custom-dropdown-button"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span>{value}</span>
        <span className="dropdown-arrow">{isOpen ? "▲" : "▼"}</span>
      </button>

      {isOpen && (
        <div className="custom-dropdown-options">
          {options.map((option) => (
            <button
              type="button"
              key={option}
              className={`custom-dropdown-option ${
                value === option ? "selected" : ""
              }`}
              onClick={() => {
                onChange({ target: { name, value: option } });
                setIsOpen(false);
              }}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function CustomDatePicker({ value, onChange }) {
  const [isOpen, setIsOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(new Date());

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const firstDay = new Date(year, month, 1).getDay();

  const calendarDays = Array.from(
    { length: 42 },
    (_, index) => new Date(year, month, 1 - firstDay + index),
  );

  const formatDate = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const today = formatDate(new Date());

  const chooseDate = (date) => {
    onChange({
      target: {
        name: "dueDate",
        value: formatDate(date),
      },
    });
    setIsOpen(false);
  };

  return (
    <div className="custom-date-picker">
      <button
        type="button"
        className="date-picker-trigger"
        onClick={() => {
          setVisibleMonth(value ? new Date(value + "T00:00:00") : new Date());
          setIsOpen(!isOpen);
        }}
      >
        <span>{value || "Select due date"}</span>
        <span>▦</span>
      </button>

      {isOpen && (
        <div className="calendar-popup">
          <div className="calendar-header">
            <button
              type="button"
              onClick={() => setVisibleMonth(new Date(year, month - 1, 1))}
            >
              ‹
            </button>

            <strong>
              {visibleMonth.toLocaleString("default", {
                month: "long",
                year: "numeric",
              })}
            </strong>

            <button
              type="button"
              onClick={() => setVisibleMonth(new Date(year, month + 1, 1))}
            >
              ›
            </button>
          </div>

          <div className="calendar-grid">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
              <div className="calendar-weekday" key={day}>
                {day}
              </div>
            ))}

            {calendarDays.map((date) => {
              const dateValue = formatDate(date);

              return (
                <button
                  type="button"
                  key={dateValue}
                  className={`calendar-day
                    ${date.getMonth() !== month ? "outside-month" : ""}
                    ${value === dateValue ? "selected-day" : ""}
                    ${today === dateValue ? "today-day" : ""}
                  `}
                  onClick={() => chooseDate(date)}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");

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

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch = task.title
      .toLowerCase()
      .includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === "All" || task.status === statusFilter;

    const matchesPriority =
      priorityFilter === "All" || task.priority === priorityFilter;

    const matchesCategory =
      categoryFilter === "All" || task.category === categoryFilter;

    return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
  });

  const clearFilters = () => {
    setSearchTerm("");
    setStatusFilter("All");
    setPriorityFilter("All");
    setCategoryFilter("All");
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
      "Are you sure you want to delete this task?",
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`http://localhost:5000/api/tasks/${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not delete task");
      }

      setTasks((previousTasks) =>
        previousTasks.filter((task) => task._id !== id),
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
            task._id === editingId ? savedTask : task,
          ),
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

  const pendingTasks = tasks.filter((task) => task.status === "Pending").length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed",
  ).length;

  const overdueTasks = tasks.filter(isOverdue).length;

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

          <div className="task-filters">
            <input
              type="text"
              className="task-search"
              placeholder="Search tasks by title..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />

            <CustomDropdown
              name="statusFilter"
              value={statusFilter}
              options={["All", "Pending", "In Progress", "Completed"]}
              onChange={(event) => setStatusFilter(event.target.value)}
            />

            <CustomDropdown
              name="priorityFilter"
              value={priorityFilter}
              options={["All", "Low", "Medium", "High"]}
              onChange={(event) => setPriorityFilter(event.target.value)}
            />

            <CustomDropdown
              name="categoryFilter"
              value={categoryFilter}
              options={["All", "Work", "Personal", "Projects", "Other"]}
              onChange={(event) => setCategoryFilter(event.target.value)}
            />

            <button
              type="button"
              className="clear-filters-btn"
              onClick={clearFilters}
            >
              Clear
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
              <CustomDatePicker
                value={formData.dueDate}
                onChange={handleChange}
              />

              <label>Category</label>
              <CustomDropdown
                name="category"
                value={formData.category}
                options={["Work", "Personal", "Projects", "Other"]}
                onChange={handleChange}
              />

              <label>Priority</label>
              <CustomDropdown
                name="priority"
                value={formData.priority}
                options={["Low", "Medium", "High"]}
                onChange={handleChange}
              />

              <label>Status</label>
              <CustomDropdown
                name="status"
                value={formData.status}
                options={["Pending", "In Progress", "Completed"]}
                onChange={handleChange}
              />

              <button type="submit" disabled={saving}>
                {saving ? "Saving..." : editingId ? "Update Task" : "Save Task"}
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

          {!loading && tasks.length > 0 && filteredTasks.length === 0 && (
            <p className="empty-message">
              No matching tasks found. Try changing your search or filters.
            </p>
          )}

          {!loading && filteredTasks.length > 0 && (
            <div className="task-items">
              {filteredTasks.map((task) => (
                <article className="task-item" key={task._id}>
                  <div className="task-info">
                    <h3>{task.title}</h3>

                    {task.description && (
                      <p className="task-description">{task.description}</p>
                    )}

                    <p>
                      Due: {new Date(task.dueDate).toLocaleDateString()}
                      <span className="task-category">{task.category}</span>
                    </p>

                    {isOverdue(task) && (
                      <span className="overdue-label">OVERDUE</span>
                    )}
                  </div>

                  <div className="task-actions">
                    <div className="task-labels">
                      <span
                        className={`status ${task.status
                          .toLowerCase()
                          .replace(" ", "-")}`}
                      >
                        {task.status}
                      </span>

                      <span
                        className={`priority ${task.priority.toLowerCase()}`}
                      >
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
