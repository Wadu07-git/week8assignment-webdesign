import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import { apiRequest } from "../services/api";
import TaskCard from "../components/TaskCard";

const emptyForm = { title: "", description: "", dueDate: "" };

function Dashboard() {
  const { token, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [notice, setNotice] = useState({ type: "", text: "" });

  const handleError = (err) => {
    // Expired or invalid token: force a fresh login
    if (err.status === 401) {
      logout();
      navigate("/login", { replace: true });
      return;
    }
    setNotice({ type: "error", text: err.message });
  };

  // Load tasks on mount
  useEffect(() => {
    let ignore = false;

    apiRequest("/api/tasks", { token })
      .then((data) => {
        if (!ignore) setTasks(data);
      })
      .catch((err) => {
        if (!ignore) handleError(err);
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  // CREATE
  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const task = await apiRequest("/api/tasks", {
        token,
        method: "POST",
        body: form
      });
      setTasks((prev) => [...prev, task]);
      setForm(emptyForm);
      setNotice({ type: "success", text: "Task added" });
    } catch (err) {
      handleError(err);
    } finally {
      setSaving(false);
    }
  };

  // UPDATE (used by both edit and the completion checkbox)
  const saveChanges = async (id, changes) => {
    try {
      const updated = await apiRequest(`/api/tasks/${id}`, {
        token,
        method: "PUT",
        body: changes
      });
      setTasks((prev) => prev.map((t) => (t._id === id ? updated : t)));
      setNotice({ type: "success", text: "Task updated" });
      return true;
    } catch (err) {
      handleError(err);
      return false;
    }
  };

  const toggleTask = (task) => saveChanges(task._id, { isCompleted: !task.isCompleted });

  // DELETE: only remove from UI after the server confirms
  const deleteTask = async (id) => {
    try {
      await apiRequest(`/api/tasks/${id}`, { token, method: "DELETE" });
      setTasks((prev) => prev.filter((t) => t._id !== id));
      setNotice({ type: "success", text: "Task deleted" });
    } catch (err) {
      handleError(err);
    }
  };

  const sortedTasks = [...tasks].sort(
    (a, b) => new Date(a.dueDate) - new Date(b.dueDate)
  );

  return (
    <div className="page">
      <header className="topbar">
        <h2>My Tasks</h2>
        <button className="secondary" onClick={() => { logout(); navigate("/login"); }}>
          Logout
        </button>
      </header>

      {notice.text && (
        <div
          className={`notice ${notice.type}`}
          role={notice.type === "error" ? "alert" : "status"}
        >
          <span>{notice.text}</span>
          <button
            aria-label="Dismiss notification"
            onClick={() => setNotice({ type: "", text: "" })}
          >
            ×
          </button>
        </div>
      )}

      <form className="add-form" onSubmit={handleCreate}>
        <label className="field">
          Title
          <input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </label>

        <label className="field">
          Description
          <input
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </label>

        <label className="field">
          Due date
          <input
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            required
          />
        </label>

        <button type="submit" disabled={saving}>
          {saving ? "Adding..." : "Add task"}
        </button>
      </form>

      <section className="task-grid" aria-live="polite">
        {loading
          ? [1, 2, 3].map((n) => (
              <div key={n} className="skeleton" aria-hidden="true" />
            ))
          : sortedTasks.length === 0
          ? <p>No tasks yet. Add your first one above.</p>
          : sortedTasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onToggle={toggleTask}
                onSave={saveChanges}
                onDelete={deleteTask}
              />
            ))}
      </section>
    </div>
  );
}

export default Dashboard;
