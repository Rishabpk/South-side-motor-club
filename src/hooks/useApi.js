import { useEffect, useState } from "react";
import { get, hasApi } from "../lib/api";

const cache = new Map(); // last sheet answer per query, so moving between pages doesn't flash a loading state

// Returns `fallback` until the sheet answers. `map` turns rows into data.
export function useApi(query, fallback, map) {
  const [data, setData] = useState(() => (cache.has(query) ? map(cache.get(query)) : fallback));
  useEffect(() => {
    if (!hasApi) return;
    let live = true;
    get(query)
      .then((rows) => {
        if (!Array.isArray(rows)) return;
        cache.set(query, rows);
        if (live) setData(map(rows));
      })
      .catch(() => { if (live) setData((prev) => prev ?? []); }); // on failure, stop "loading"
    return () => { live = false; };
  }, [query]); // eslint-disable-line react-hooks/exhaustive-deps
  return data;
}
