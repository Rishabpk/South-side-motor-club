import { eventType } from "../lib/events";

// One entry per admin tab. To add a tab, add an entry here and a matching tab in the sheet and Code.gs.
// fields: [sheet column, label]   status: columns shown as state   actions: buttons that write to the sheet
export const PANELS = [
  {
    tab: "Applications", label: "Applications", note: true, status: ["status"],
    fields: [["id", "ID"], ["name", "Name"], ["phone", "Phone"], ["car", "Car"], ["area", "Area"], ["mods", "Mods"], ["photos", "Photos"]],
    actions: [
      { label: "Approve", values: (note) => ({ status: "approved", message: note }) },
      { label: "Decline", values: (note) => ({ status: "declined", message: note }) },
    ],
  },
  {
    tab: "Garage", label: "Garage", status: ["approved"],
    fields: [["car", "Ride"], ["owner", "Owner"], ["note", "Note"]],
    actions: [
      { label: "Approve", values: () => ({ approved: "yes" }) },
      { label: "Remove", values: () => ({ approved: "no" }) },
    ],
  },
  {
    tab: "Events", label: "Events", status: [], add: true, edit: true, remove: true,
    statusText: (row) => (row.show === "no" ? "Hidden from website" : "Live on website"),
    fields: [["kind", "Type"], ["title", "Title"], ["when", "When"], ["where", "Place"], ["area", "Area"], ["start_name", "Start"], ["end_name", "End"]],
    groups: [["Meet", "Meets"], ["Drive", "Drives"]], groupOf: (row) => eventType(row.kind),
    actions: [
      { label: "Show", values: () => ({ show: "yes" }) },
      { label: "Hide", values: () => ({ show: "no" }) },
    ],
  },
  {
    tab: "Bookings", label: "Bookings", ticketing: true, status: ["paid", "checked_in"],
    fields: [["code", "Code"], ["event", "Event"], ["tickets", "Tickets"], ["name", "Name"], ["phone", "Phone"], ["total", "Total"]],
    actions: [
      { label: "Mark paid", values: () => ({ paid: "yes" }) },
      { label: "Check in", values: () => ({ checked_in: "yes" }) },
    ],
  },
];
