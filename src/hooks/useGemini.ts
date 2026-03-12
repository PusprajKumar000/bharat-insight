'use client';

import { useState, useCallback } from 'react';
import { ChatMessage, AIContext } from '@/types';
import { generateId } from '@/lib/utils';

export function useGemini() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = useCallback(async (content: string, context: AIContext) => {
    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    const assistantMessage: ChatMessage = {
      id: generateId(),
      role: 'assistant',
      content: '',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, assistantMessage]);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: content, context }),
      });

      if (!res.ok) {
        const text = await res.text().catch(() => '');
        const msg = res.status === 429
          ? 'Rate limit exceeded. Please wait a moment and try again.'
          : res.status === 403
          ? 'API key is invalid or lacks permission.'
          : res.status === 404
          ? 'AI model not found. Please contact support.'
          : text || 'AI request failed';
        throw new Error(msg);
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        let accumulated = '';
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          accumulated += decoder.decode(value, { stream: true });
          const current = accumulated;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMessage.id ? { ...m, content: current } : m
            )
          );
        }
      }
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Sorry, I encountered an error. Please try again.';
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMessage.id
            ? { ...m, content: errMsg }
            : m
        )
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearMessages = useCallback(() => setMessages([]), []);

  return { messages, isLoading, sendMessage, clearMessages };
}
