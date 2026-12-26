
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("myTasks"));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [task, setTask] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [priority, setPriority] = useState("Medium");
  const [dueDate, setDueDate] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [darkMode, setDarkMode] = useState(
    localStorage.getItem("darkMode") === "true"
  );

  useEffect(() => {
    localStorage.setItem("myTasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("darkMode", String(darkMode));
  }, [darkMode]);

  function addTask() {
    if (!task.trim()) return;

    const newTask = {
      id: Date.now(),
      title: task.trim(),
      completed: false,
      priority: priority,
      dueDate: dueDate,
    };

    setTasks((prevTasks) => [...prevTasks, newTask]);
    setTask("");
    setPriority("Medium");
    setDueDate("");
  }

  function deleteTask(id) {
    setTasks((prevTasks) =>
      prevTasks.filter((item) => item.id !== id)
    );

    if (editingId === id) {
      cancelEdit();
    }
  }

  function editTask(item) {
    setTask(item.title);
    setPriority(item.priority || "Medium");
    setDueDate(item.dueDate || "");
    setEditingId(item.id);
  }

  function updateTask() {
    if (!task.trim()) return;

    setTasks((prevTasks) =>
      prevTasks.map((item) =>
        item.id === editingId
          ? {
              ...item,
              title: task.trim(),
              priority: priority,
              dueDate: dueDate,
            }
          : item
      )
    );

    cancelEdit();
  }

  function cancelEdit() {
    setTask("");
    setEditingId(null);
    setPriority("Medium");
    setDueDate("");
  }

  function toggleTask(id) {
    setTasks((prevTasks) =>
      prevTasks.map((item) =>
        item.id === id
          ? { ...item, completed: !item.completed }
          : item
      )
    );
  }

  const totalTasks = tasks.length;

  const completedCount = tasks.filter(
    (item) => item.completed
  ).length;

  const pendingCount = totalTasks - completedCount;
  const progress =
  totalTasks === 0
    ? 0
    : Math.round((completedCount / totalTasks) * 100);
    const [sortBy, setSortBy] = useState("default");

  const filteredTasks = tasks.filter((item) => {
    const matchesSearch = item.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "all" ||
      (filter === "pending" && !item.completed) ||
      (filter === "completed" && item.completed);

    return matchesSearch && matchesFilter;
  });

  return (
    <div className={darkMode ? "app dark" : "app"}>
      <div className="task-card">

        <div className="header">
          <div>
            <h1>My Task Manager</h1>
            <p>Organize your daily tasks easily.</p>
          </div>

          <div className="header-actions">
            <div className="header-icon">✓</div>

            <button
              className="theme-btn"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? "☀️ Light Mode" : "🌙 Dark Mode"}
            </button>
          </div>
        </div>

        {/* Dashboard Statistics */}

        <div className="stats">
          <div className="stat-box total">
            <span>Total Tasks</span>
            <h2>{totalTasks}</h2>
          </div>
          {/* Task Progress */}

<div className="progress-section">
  <div className="progress-info">
    <span>Task Progress</span>
    <strong>{progress}%</strong>
  </div>

  <div className="progress-track">
    <div
      className="progress-fill"
      style={{ width: `${progress}%` }}
    ></div>
  </div>
</div>

          <div className="stat-box pending">
            <span>Pending Tasks</span>
            <h2>{pendingCount}</h2>
          </div>

          <div className="stat-box completed">
            <span>Completed Tasks</span>
            <h2>{completedCount}</h2>
          </div>
        </div>

        {/* Add or Edit Task */}

        <h3>{editingId ? "Edit Task" : "Add New Task"}</h3>

        <div className="input-area">
          <input
            type="text"
            placeholder="Enter your task..."
            value={task}
            onChange={(e) => setTask(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                editingId ? updateTask() : addTask();
              }
            }}
          />

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="High">🔴 High</option>
            <option value="Medium">🟡 Medium</option>
            <option value="Low">🟢 Low</option>
          </select>

          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />

          <button
            onClick={editingId ? updateTask : addTask}
          >
            {editingId ? "Update Task" : "+ Add Task"}
          </button>

          {editingId && (
            <button
              className="edit-btn"
              onClick={cancelEdit}
            >
              Cancel
            </button>
          )}
        </div>

        {/* Search */}

        <input
          className="search-input"
          type="text"
          placeholder="🔍 Search your tasks..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {/* Filters */}

        <div className="filters">
          <button
            className={filter === "all" ? "active" : ""}
            onClick={() => setFilter("all")}
          >
            All ({totalTasks})
          </button>

          <button
            className={filter === "pending" ? "active" : ""}
            onClick={() => setFilter("pending")}
          >
            Pending ({pendingCount})
          </button>

          <button
            className={filter === "completed" ? "active" : ""}
            onClick={() => setFilter("completed")}
          >
            Completed ({completedCount})
          </button>
        </div>

        {/* Task List */}

        <div className="task-heading">
          <h3>My Tasks ({totalTasks})</h3>

          {completedCount > 0 && (
            <button
              className="clear-btn"
              onClick={() =>
                setTasks((prevTasks) =>
                  prevTasks.filter((item) => !item.completed)
                )
              }
            >
              Clear Completed
            </button>
          )}
        </div>

        {filteredTasks.length === 0 ? (
          <p className="empty">
            No tasks yet. Add your first task!
          </p>
        ) : (
          <ul>
            {filteredTasks.map((item) => (
              <li key={item.id}>

                <label className="task-label">
                  <input
                    type="checkbox"
                    checked={Boolean(item.completed)}
                    onChange={() => toggleTask(item.id)}
                  />

                  <span
                    className={item.completed ? "completed" : ""}
                  >
                    {item.title}
                  </span>

                  <small className="task-meta">
                    <span
                      className={`priority ${(item.priority || "Medium").toLowerCase()}`}
                    >
                      {item.priority || "Medium"}
                    </span>

                    {item.dueDate && (
                      <span className="due-date">
                        📅 {item.dueDate}
                      </span>
                    )}

                    {item.dueDate &&
  !item.completed &&
  new Date(item.dueDate + "T23:59:59") < new Date() && (
    <span className="overdue-badge">
      ⚠️ Overdue
    </span>
)}
                  </small>
                </label>

                <div className="task-actions">
                  <button
                    className="edit-btn"
                    onClick={() => editTask(item)}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => deleteTask(item.id)}
                  >
                    Delete
                  </button>
                </div>

              </li>
            ))}
          </ul>
        )}

        <p className="footer">
          Keep going! Small steps make big progress.
        </p>

      </div>
    </div>
  );
}

export default App;
