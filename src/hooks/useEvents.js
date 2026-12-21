import { hasApi } from "../lib/api";
import { toEvents } from "../lib/events";
import { useApi } from "./useApi";

// null = still loading, [] = nothing scheduled. Without a connected sheet there is nothing to load.
export const useEvents = () => useApi("action=events", hasApi ? null : [], toEvents);
