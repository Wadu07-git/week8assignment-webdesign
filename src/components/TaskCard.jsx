import { useState } from "react";

const toInputDate = (value) =>
  value ? new Date(value).toISOString().slice(0, 10) : "";

const displayDate = (value) =>
  new Date(value).toLocaleDateString(undefined, {
    timeZone: "UTC",
    year: "numeric",
    month: "short",
    day: "numeric"
  });

function TaskCard({ task, onToggle, onSave, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState({ title: "", description: "", dueDate: "" });

  const startEdit = () => {
    setDraft({
      title: task.title,
      description: task.description || "",
      dueDate: toInputDate(task.dueDate)
    });
    setEditing(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setBusy(true);
    const ok = await onSave(task._id, draft);
    setBusy(false);
    if (ok) setEditing(false);
  };

  if (editing) {
    return (
      <article className="task-card">
        <form onSubmit={handleSave} className="stack">
          <label className="field">
            Title
            <input
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              required
            />
          </label>

          <label className="field">
            Description
            <textarea
              rows={3}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            />
          </label>

          <label className="field">
            Due date
            <input
              type="date"
              value={draft.dueDate}
              onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })}
              required
            />
          </label>

          <div className="actions">
            <button type="submit" disabled={busy}>
              {busy ? "Saving..." : "Save"}
            </button>
            <button type="button" className="secondary" onClick={() => setEditing(false)}>
              Cancel
            </button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <article className={`task-card ${task.isCompleted ? "done" : ""}`}>
      <label className="check">
        <input
          type="checkbox"
          checked={task.isCompleted}
          onChange={() => onToggle(task)}
          aria-label={`Mark "${task.title}" as completed`}
        />
        {task.isCompleted ? "Completed" : "Pending"}
      </label>

      <h3>{task.title}</h3>
      <p>{task.description || "No description"}</p>
      <p className="due">Due: {displayDate(task.dueDate)}</p>

      <div className="actions">
        <button className="secondary" onClick={startEdit}>Edit</button>
        <button className="danger" onClick={() => onDelete(task._id)}>Delete</button>
      </div>
    </article>
  );
}

export default TaskCard;
