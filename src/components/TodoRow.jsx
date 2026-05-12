import { useState } from "react";
import { normalizePriority, priorityDisplay } from "../priority";

function toDatetimeLocalValue(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fromDatetimeLocalValue(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export default function TodoRow({ todo, onToggle, onSave, onDelete, busy }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(todo.title ?? "");
  const [description, setDescription] = useState(todo.description ?? "");
  const [dueDate, setDueDate] = useState(toDatetimeLocalValue(todo.dueDate));
  const [priority, setPriority] = useState(normalizePriority(todo.priority));

  const startEdit = () => {
    setTitle(todo.title ?? "");
    setDescription(todo.description ?? "");
    setDueDate(toDatetimeLocalValue(todo.dueDate));
    setPriority(normalizePriority(todo.priority));
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
  };

  const handleSave = async () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const dueIso = dueDate ? fromDatetimeLocalValue(dueDate) : null;
    await onSave(todo._id, {
      title: trimmed,
      description: description.trim() || undefined,
      dueDate: dueIso,
      priority: normalizePriority(priority),
    });
    setEditing(false);
  };

  const dueLabel = todo.dueDate
    ? new Date(todo.dueDate).toLocaleString("ko-KR", {
        dateStyle: "short",
        timeStyle: "short",
      })
    : null;

  if (editing) {
    return (
      <li className="todo-row todo-row--edit">
        <div className="todo-row__fields">
          <label className="field">
            <span>제목</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} disabled={busy} />
          </label>
          <label className="field">
            <span>설명</span>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              disabled={busy}
            />
          </label>
          <div className="todo-row__inline">
            <label className="field">
              <span>마감</span>
              <input
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                disabled={busy}
              />
            </label>
            <label className="field">
              <span>우선순위</span>
              <select value={normalizePriority(priority)} onChange={(e) => setPriority(e.target.value)} disabled={busy}>
                <option value="상">상</option>
                <option value="중">중</option>
                <option value="하">하</option>
              </select>
            </label>
          </div>
        </div>
        <div className="todo-row__actions">
          <button type="button" className="btn primary" onClick={handleSave} disabled={busy || !title.trim()}>
            저장
          </button>
          <button type="button" className="btn ghost" onClick={cancelEdit} disabled={busy}>
            취소
          </button>
        </div>
      </li>
    );
  }

  return (
    <li className={`todo-row ${todo.completed ? "todo-row--done" : ""}`}>
      <label className="todo-row__check">
        <input
          type="checkbox"
          checked={!!todo.completed}
          onChange={() => onToggle(todo)}
          disabled={busy}
        />
        <span className="todo-row__title">{todo.title}</span>
      </label>
      {todo.description ? <p className="todo-row__desc">{todo.description}</p> : null}
      <div className="todo-row__meta">
        {dueLabel ? <span className="badge">마감 {dueLabel}</span> : null}
        <span className="badge subtle">우선순위 {priorityDisplay(todo.priority)}</span>
      </div>
      <div className="todo-row__actions">
        <button type="button" className="btn ghost" onClick={startEdit} disabled={busy}>
          수정
        </button>
        <button type="button" className="btn danger" onClick={() => onDelete(todo._id)} disabled={busy}>
          삭제
        </button>
      </div>
    </li>
  );
}
