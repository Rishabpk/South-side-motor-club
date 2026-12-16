import { useState } from "react";

// A list kept in this visitor's browser (their tickets, their pending garage entries).
export function useStored(key) {
  const [list, setList] = useState(() => {
    try { return JSON.parse(localStorage.getItem(key)) || []; } catch { return []; }
  });
  const save = (next) => {
    setList(next);
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* storage unavailable */ }
  };
  return [list, save];
}
