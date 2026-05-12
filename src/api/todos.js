const trimSlash = (s) => s.replace(/\/$/, "");

/** Dev에서는 Vite 프록시로 같은 출처 /todos 요청, 빌드 후에는 기본으로 localhost:5000 */
function apiOrigin() {
  const fromEnv = import.meta.env.VITE_API_URL || "http://localhost:5000";
  if (fromEnv) return trimSlash(fromEnv);
  if (import.meta.env.DEV) return "";
  return "http://localhost:5000";
}

const todosPath = () => import.meta.env.VITE_TODOS_PATH || "/todos";

function todosBase() {
  return `${apiOrigin()}${todosPath()}`;
}

function urlForId(id) {
  return `${todosBase()}/${id}`;
}

async function parseJson(res) {
  try {
    return await res.json();
  } catch {
    return {};
  }
}

export async function fetchTodos() {
  const res = await fetch(todosBase());
  const body = await parseJson(res);
  if (!res.ok) {
    const err = new Error(body.message || "목록을 불러오지 못했습니다.");
    err.body = body;
    throw err;
  }
  return body;
}

export async function createTodo(payload) {
  const res = await fetch(todosBase(), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await parseJson(res);
  if (!res.ok) {
    const err = new Error(body.message || "저장하지 못했습니다.");
    err.body = body;
    throw err;
  }
  return body;
}

export async function updateTodo(id, payload) {
  const res = await fetch(urlForId(id), {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const body = await parseJson(res);
  if (!res.ok) {
    const err = new Error(body.message || "수정하지 못했습니다.");
    err.body = body;
    throw err;
  }
  return body;
}

export async function deleteTodo(id) {
  const res = await fetch(urlForId(id), { method: "DELETE" });
  const body = await parseJson(res);
  if (!res.ok) {
    const err = new Error(body.message || "삭제하지 못했습니다.");
    err.body = body;
    throw err;
  }
  return body;
}
