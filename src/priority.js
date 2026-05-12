/** 서버 enum: 상 | 중 | 하 (구 데이터는 숫자 3·2·1일 수 있음) */
const LEVELS = ["상", "중", "하"];

export function normalizePriority(p) {
  if (LEVELS.includes(p)) return p;
  const n = Number(p);
  if (n === 3) return "상";
  if (n === 2) return "중";
  if (n === 1) return "하";
  return "중";
}

export function priorityDisplay(p) {
  if (LEVELS.includes(p)) return p;
  const n = Number(p);
  if (n === 3) return "상";
  if (n === 2) return "중";
  if (n === 1) return "하";
  return "-";
}
