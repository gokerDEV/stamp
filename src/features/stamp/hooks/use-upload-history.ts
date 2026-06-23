import { useState, useEffect, useCallback } from "react";
import { get, set } from "idb-keyval";

export interface HistoryItem {
  id: string;
  name: string;
  type: string;
  dataUrl: string;
  timestamp: number;
}

const HISTORY_KEY = "stamp-upload-history";
const MAX_HISTORY = 10;

export function useUploadHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  useEffect(() => {
    get<HistoryItem[]>(HISTORY_KEY).then((data) => {
      if (data) {
        setHistory(data);
      }
    });
  }, []);

  const addToHistory = useCallback(async (file: File) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      const dataUrl = e.target?.result as string;
      if (!dataUrl) return;

      const newItem: HistoryItem = {
        id: crypto.randomUUID(),
        name: file.name,
        type: file.type,
        dataUrl,
        timestamp: Date.now(),
      };

      setHistory((prev) => {
        // Remove item with the same name if it exists, add to front, keep max 10
        const filtered = prev.filter((p) => p.name !== file.name);
        const next = [newItem, ...filtered].slice(0, MAX_HISTORY);
        set(HISTORY_KEY, next).catch(console.error);
        return next;
      });
    };
    reader.readAsDataURL(file);
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    set(HISTORY_KEY, []).catch(console.error);
  }, []);

  const loadHistoryItem = useCallback(async (item: HistoryItem): Promise<File> => {
    const res = await fetch(item.dataUrl);
    const blob = await res.blob();
    return new File([blob], item.name, { type: item.type });
  }, []);

  return { history, addToHistory, clearHistory, loadHistoryItem };
}
