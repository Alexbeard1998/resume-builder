import type { Middleware } from "@reduxjs/toolkit";

const past: string[] = [];
const future: string[] = [];
const MAX_HISTORY = 50;

export const historyMiddleware: Middleware = (store) => (next) => (action: any) => {

  if (action.type === "@@history/CLEAR") {
    past.length = 0;
    future.length = 0;
    return next(action);
  }
  // 1. Если это LOAD_FROM_HISTORY, мы не должны его сохранять в историю
  if (action.type === "resume/LOAD_FROM_HISTORY") {
    return next(action);
  }

  // Снимаем состояние ДО того, как экшен пойдет дальше
  const prevState = store.getState() as any;

  // 2. СОХРАНИТЬ СНИМОК
  if (action.type === "@@history/SAVE") {
    const snapshot = JSON.stringify(prevState.resume);
    if (past[past.length - 1] !== snapshot) {
      past.push(snapshot);
      if (past.length > MAX_HISTORY) past.shift();
      future.length = 0;
      console.log("📸 Снимок сохранен. Всего:", past.length);
    }
    return next(action);
  }

  // 3. ОТМЕНИТЬ (Ctrl+Z)
  if (action.type === "@@history/UNDO") {
    if (past.length > 0) {
      const previous = past.pop() as string;
      future.push(JSON.stringify(prevState.resume));

      store.dispatch({
        type: "resume/LOAD_FROM_HISTORY",
        payload: JSON.parse(previous),
      });
      console.log("⏪ Отменено");
    } else {
      console.log("⏪ Нечего отменять");
    }
    return next(action);
  }

  // 4. ПОВТОРИТЬ (Ctrl+Y)
  if (action.type === "@@history/REDO") {
    if (future.length > 0) {
      const nextState = future.pop() as string;
      past.push(JSON.stringify(prevState.resume));

      store.dispatch({
        type: "resume/LOAD_FROM_HISTORY",
        payload: JSON.parse(nextState),
      });
      console.log("⏩ Повторено");
    }
    return next(action);
  }

  // 5. Все остальные экшены (ввод текста, ответы AI) просто пропускаем
  return next(action);
};