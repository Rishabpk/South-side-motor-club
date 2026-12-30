import { eventType } from "../lib/events";

// One entry per admin tab.
export const PANELS = [
  {
    tab: "Applications", label: "Applications", short: "Requests", noun: "application", note: true, remove: true, status: ["status"],
    filter: (row) => !["approved", "declined"].includes(String(row.status || "").toLowerCase()),
    fields: [["id", "ID"], ["phone", "WhatsApp"], ["car", "Vehicles"], ["mods", "Builds"]],
    actions: [
      { label: "Approve & Add to Garage", op: "approveApplication" },
      { label: "Decline", values: (note) => ({ status: "declined", message: note }) },
    ],
  },
  {
    tab: "Garage", label: "Garage", noun: "vehicle", edit: true, remove: true, status: ["approved"],
    fields: [["owner", "Owner"], ["note", "Modifications"]],
    actions: [
      { label: "Show in Garage", when: (row) => row.approved !== "yes", values: () => ({ approved: "yes" }) },
      { label: "Hide", when: (row) => row.approved === "yes", values: () => ({ approved: "no" }) },
    ],
  },
  {
    tab: "Events", label: "Events", noun: "event", status: [], add: true, edit: true, remove: true,
    statusText: (row) => (row.show === "no" ? "Hidden from website" : "Live on website"),
    fields: [["kind", "Type"], ["when", "When"], ["where", "Place"], ["area", "Area"], ["start_name", "Start"], ["end_name", "End"]],
    groups: [["Meet", "Meets"], ["Drive", "Drives"]], groupOf: (row) => eventType(row.kind),
    actions: [
      { label: "Show", when: (row) => row.show === "no", values: () => ({ show: "yes" }) },
      { label: "Hide", when: (row) => row.show !== "no", values: () => ({ show: "no" }) },
    ],
  },
  { tab: "Hero", label: "Hero Video", short: "Video" }, // not a list: shown by HeroPanel.jsx
  { tab: "Gallery", label: "Gallery" }, // shown by GalleryPanel.jsx
  {
    tab: "Bookings", label: "Bookings", noun: "booking", ticketing: true, status: ["paid", "checked_in"],
    fields: [["code", "Code"], ["event", "Event"], ["tickets", "Tickets"], ["name", "Name"], ["phone", "Phone"], ["total", "Total"]],
    actions: [
      { label: "Mark paid", values: () => ({ paid: "yes" }) },
      { label: "Check in", values: () => ({ checked_in: "yes" }) },
    ],
  },
];
