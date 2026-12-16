import { API_URL } from "../config";

export const hasApi = Boolean(API_URL);

// Resolves true when the request was sent. no-cors means the response itself can't be read.
export const post = (type, row) =>
  hasApi
    ? fetch(API_URL, { method: "POST", mode: "no-cors", body: JSON.stringify({ type, row }) }).then(() => true, () => false)
    : Promise.resolve(false);

export const get = (query) => fetch(`${API_URL}?${query}`).then((r) => r.json());

// Admin calls need the reply, so they use a normal (readable) request. The code is checked by the sheet, never by the site.
export const adminCall = (body) =>
  fetch(API_URL, { method: "POST", body: JSON.stringify({ type: "admin", ...body }) }).then((r) => r.json());
