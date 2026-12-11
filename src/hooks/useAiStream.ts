import { useState, useRef, useCallback } from "react";

interface UseAiStreamOptions {
  onChunk: (chunk: string) => void;
  onStart?: () => void;
  onFinish?: () => void;
}
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001/"

export function useAiStream({
  onChunk,
  onStart,
  onFinish,
}: UseAiStreamOptions) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const stopStream = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsStreaming(false);
    }
  }, []);

  const startStream = useCallback(
    async (currentText: string) => {
      // Отмена предыдущего потока, если он еще идет
        stopStream();

      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsStreaming(true);
      setError(null);
      onStart?.();

      try {
            const response = await fetch(`${API_URL}/ai/improve-text`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json', 
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}` 
        },
        body: JSON.stringify({ text: currentText }), 
        signal: controller.signal,
      });
        if (!response.ok || !response.body) {
          throw new Error("Ошибка соединения со стримом");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          // Декодировка Uint8Array в строку с учетом многобайтовых символов (кириллица!)
          buffer += decoder.decode(value, { stream: true });

          // Разбор SSE-сообщения, разделенные двойным переносом строки
          const lines = buffer.split("\n\n");
          // Последний элемент может быть неполным чанком, оставляем его в буфере
          buffer = lines.pop() || "";

          for (const line of lines) {
            if (line.startsWith("data: ")) {
              const dataStr = line.slice(6).trim();
              if (dataStr === "[DONE]") {
                return;
              }
              try {
                const parsed = JSON.parse(dataStr);
                if (parsed.chunk) {
                  onChunk(parsed.chunk);
                }
              } catch {
                // Игнорим битый JSON, если чанк склеился
              }
            }
          }
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") {
          setError(err instanceof Error ? err.message : "Неизвестная ошибка")
          console.log("🛑 AbortError перехвачен в хуке");
          return;
        }
      } finally {
        setIsStreaming(false);
        abortControllerRef.current = null;
        onFinish?.();
      }
    },
    [onChunk, onStart, onFinish, stopStream],
  );

  return { startStream, stopStream, isStreaming, error };
}
