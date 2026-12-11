import { describe, it, expect, beforeEach } from "vitest";
import { configureStore } from "@reduxjs/toolkit";
import { historyMiddleware } from "./historyMiddleware";
import resumeReducer, {
  updatePersonalInfo,
} from "../features/resume/resumeSlice";

// Создаем тестовый стор с middleware
const createTestStore = () => {
  return configureStore({
    reducer: { resume: resumeReducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(historyMiddleware),
  });
};

describe("historyMiddleware", () => {
  let store: ReturnType<typeof createTestStore>;

  beforeEach(() => {
    store = createTestStore();
    store.dispatch({ type: "@@history/CLEAR" });
  });

  it("должен сохранять снимок и откатывать (UNDO)", () => {
    // 1. Заполняем начальными данными
    store.dispatch(
      updatePersonalInfo({ field: "summary", value: "Старый текст" }),
    );

    // 2. Сохраняем снимок (как перед AI-генерацией)
    store.dispatch({ type: "@@history/SAVE" });

    // 3. Меняем текст (имитация AI)
    store.dispatch(
      updatePersonalInfo({ field: "summary", value: "Новый текст от AI" }),
    );
    expect(store.getState().resume.personalInfo.summary).toBe(
      "Новый текст от AI",
    );

    // 4. Откатываем (Ctrl+Z)
    store.dispatch({ type: "@@history/UNDO" });
    expect(store.getState().resume.personalInfo.summary).toBe("Старый текст");
  });

  it("должен возвращать текст обратно (REDO)", () => {
    store.dispatch(
      updatePersonalInfo({ field: "summary", value: "Старый текст" }),
    );
    store.dispatch({ type: "@@history/SAVE" });
    store.dispatch(
      updatePersonalInfo({ field: "summary", value: "Новый текст от AI" }),
    );

    // Отменяем
    store.dispatch({ type: "@@history/UNDO" });
    expect(store.getState().resume.personalInfo.summary).toBe("Старый текст");

    // Повторяем
    store.dispatch({ type: "@@history/REDO" });
    expect(store.getState().resume.personalInfo.summary).toBe(
      "Новый текст от AI",
    );
  });

  it("не должен откатывать, если история пуста", () => {
    store.dispatch(updatePersonalInfo({ field: "summary", value: "Текст" }));

    // Пытаемся отменить без сохранения
    store.dispatch({ type: "@@history/UNDO" });

    // Текст не должен измениться
    expect(store.getState().resume.personalInfo.summary).toBe("Текст");
  });
});
