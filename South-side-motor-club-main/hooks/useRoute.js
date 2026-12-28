import { useEffect, useState } from "react";

// "#/garage" -> { name: "garage" }   "#/event/abc123" -> { name: "event", param: "abc123" }
// Anything else (including "#events") is the home page: { name: "" }.
const read = () => {
  const m = window.location.hash.match(/^#\/([\w-]*)(?:\/([\w-]+))?/);
  return { name: m?.[1] ?? "", param: m?.[2] };
};

export function useRoute() {
  const [route, setRoute] = useState(read);
  useEffect(() => {
    const onChange = () => setRoute(read());
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}
