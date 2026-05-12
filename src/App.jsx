import { useCallback, useEffect, useState } from "react";
import { createTodo, deleteTodo, fetchTodos, updateTodo } from "./api/todos";
import TodoRow from "./components/TodoRow";
import { normalizePriority } from "./priority";
import "./App.css";

function formatValidationMessage(body) {
  if (!body?.errors || typeof body.errors !== "object") return null;
  return Object.entries(body.errors)
    .map(([k, v]) => `${k}: ${v}`)
    .join(" · ");
}

export default function App() {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const [newTitle, setNewTitle] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newDue, setNewDue] = useState("");
  const [newPriority, setNewPriority] = useState("중");

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const list = await fetchTodos();
      setTodos(Array.isArray(list) ? list : []);
    } catch (e) {
      setError(e.message || "목록을 불러오지 못했습니다.");
      setTodos([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 마운트 시 서버 목록과 동기화
    void load();
  }, [load]);

  const handleAdd = async (e) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    setBusy(true);
    setError(null);
    const payload = {
      title,
      description: newDescription.trim() || undefined,
      dueDate: newDue ? new Date(newDue).toISOString() : undefined,
      priority: normalizePriority(newPriority),
    };
    try {
      await createTodo(payload);
      setNewTitle("");
      setNewDescription("");
      setNewDue("");
      setNewPriority("중");
      await load();
    } catch (e) {
      const extra = formatValidationMessage(e.body);
      setError(extra ? `${e.message} (${extra})` : e.message);
    } finally {
      setBusy(false);
    }
  };

  const handleToggle = async (todo) => {
    setBusy(true);
    setError(null);
    try {
      await updateTodo(todo._id, { completed: !todo.completed });
      await load();
    } catch (e) {
      const extra = formatValidationMessage(e.body);
      setError(extra ? `${e.message} (${extra})` : e.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSave = async (id, updates) => {
    setBusy(true);
    setError(null);
    try {
      await updateTodo(id, updates);
      await load();
    } catch (e) {
      const extra = formatValidationMessage(e.body);
      setError(extra ? `${e.message} (${extra})` : e.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("이 할 일을 삭제할까요?")) return;
    setBusy(true);
    setError(null);
    try {
      await deleteTodo(id);
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="app">
      <header className="app__header">
        <h1>할 일</h1>
        <p className="app__sub">추가 · 수정 · 삭제는 서버에 바로 반영됩니다.</p>
      </header>

      {error ? (
        <div className="banner banner--error" role="alert">
          {error}
        </div>
      ) : null}

      <section className="card">
        <h2 className="card__title">새 할 일</h2>
        <form className="form-add" onSubmit={handleAdd}>
          <label className="field">
            <span>제목</span>
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="무엇을 할까요?"
              disabled={busy}
              required
            />
          </label>
          <label className="field">
            <span>설명</span>
            <textarea
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              rows={2}
              placeholder="선택"
              disabled={busy}
            />
          </label>
          <div className="form-add__row">
            <label className="field">
              <span>마감</span>
              <input
                type="datetime-local"
                value={newDue}
                onChange={(e) => setNewDue(e.target.value)}
                disabled={busy}
              />
            </label>
            <label className="field">
              <span>우선순위</span>
              <select value={normalizePriority(newPriority)} onChange={(e) => setNewPriority(e.target.value)} disabled={busy}>
                <option value="상">상</option>
                <option value="중">중</option>
                <option value="하">하</option>
              </select>
            </label>
            <button type="submit" className="btn primary" disabled={busy || !newTitle.trim()}>
              추가
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <div className="card__head">
          <h2 className="card__title">목록</h2>
          <button type="button" className="btn ghost btn--small" onClick={load} disabled={busy || loading}>
            새로고침
          </button>
        </div>
        {loading ? (
          <p className="muted">불러오는 중…</p>
        ) : todos.length === 0 ? (
          <p className="muted">할 일이 없습니다. 위에서 추가해 보세요.</p>
        ) : (
          <ul className="todo-list">
            {todos.map((todo) => (
              <TodoRow
                key={todo._id}
                todo={todo}
                onToggle={handleToggle}
                onSave={handleSave}
                onDelete={handleDelete}
                busy={busy}
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
