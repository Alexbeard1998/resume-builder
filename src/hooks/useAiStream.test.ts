import { describe, it, expect, vi } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useAiStream } from "./useAiStream";

// Мокаем fetch
globalThis.fetch = vi.fn();

describe("useAiStream", () => {
  it("должен собирать текст из чанков", async () => {
    // Имитируем поток
    const mockReader = {
      read: vi.fn()
        .mockResolvedValueOnce({ done: false, value: new TextEncoder().encode('data: {"chunk":"При"}\n\n') })
        .mockResolvedValueOnce({ done: false, value: new TextEncoder().encode('data: {"chunk":"вет"}\n\n') })
        .mockResolvedValueOnce({ done: true, value: undefined }),
    };
    
    (fetch as any).mockResolvedValue({
      ok: true,
      body: { getReader: () => mockReader },
    });

    const onChunk = vi.fn();
    const { result } = renderHook(() => useAiStream({ onChunk }));

    act(() => {
      result.current.startStream("test");
    });

    await waitFor(() => {
      expect(onChunk).toHaveBeenCalledWith("При");
      expect(onChunk).toHaveBeenCalledWith("вет");
    });
  });
});