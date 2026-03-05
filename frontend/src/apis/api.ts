const API_BASE = "/api"; // replace with your real base

export async function mockFetch(path: string, opts?: RequestInit) {
  // simple wrapper — replace with axios or real fetch logic later
  // Add a small delay to simulate network
  await new Promise((r) => setTimeout(r, 450));
  // default mock responses for the demo
  if (path === "/chats" && (!opts || opts.method === "GET")) {
    return {
      ok: true,
      json: async () => ([
        { id: "3", title: "API Debugging", count: 6, isFavorite: false, onOpen: false },
        { id: "4", title: "Database Issues", count: 4, isFavorite: false, onOpen: false }
      ])
    };
  }
  if (path === "/favorites" && (!opts || opts.method === "GET")) {
    return {
      ok: true,
      json: async () => ([
        { id: "1", title: "Project Setup", count: 10, isFavorite: true, onOpen: false },
        { id: "2", title: "Auth Flow", count: 8, isFavorite: true, onOpen: false }
      ])
    };
  }
  if (path.startsWith("/chats/") && (!opts || opts.method === "GET")) {
    const id = path.split("/")[2];
    return {
      ok: true,
      json: async () => ({
        id,
        messages: [
          { id: "m1", text: `Mock message 1 for chat ${id}`, date: Date.now() },
          { id: "m2", text: `Mock message 2 for chat ${id}`, date: Date.now() }
        ]
      })
    };
  }
  if (path === "/chats" && opts && opts.method === "POST") {
    const body = opts.body ? JSON.parse(String(opts.body)) : {};
    const newId = Date.now().toString();
    return {
      ok: true,
      json: async () => ({ id: newId, title: body.title, count: 0, isFavorite: false, onOpen: false })
    };
  }
  // default:
  return { ok: false, status: 404, json: async () => ({}) };
}
