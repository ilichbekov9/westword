export type Data = Record<string, any>;

// Keep the previous guest key and the data envelope on the same origin.
export const GUEST_KEY = "westword-1-local";
type StorageLike = Pick<Storage, "getItem" | "setItem">;
type View = {data: Data; storageError: boolean};

function read(storage: StorageLike): Data {
  const raw = storage.getItem(GUEST_KEY);
  if (raw === null) return {};
  const data = JSON.parse(raw)?.data;
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error("Некорректные данные прогресса");
  }
  return data;
}

function apply(base: Data, changes: Data) {
  const next = {...base, ...changes};
  for (const key of Object.keys(changes)) {
    if (changes[key] === null) delete next[key];
  }
  return next;
}

// Read before writing to pick up edits made in other tabs. A failed write
// keeps its changes in memory for the next write or focus event.
export function guestStore(getStorage: () => StorageLike, publish: (view: View) => void) {
  let data: Data = {};
  let pending: Data = {};
  function update(changes: Data = {}) {
    pending = {...pending, ...changes};
    let storageError = false;
    try {
      const storage = getStorage();
      data = apply(read(storage), pending);
      if (Object.keys(pending).length) {
        storage.setItem(GUEST_KEY, JSON.stringify({data}));
        pending = {};
      }
    } catch {
      data = apply(data, pending);
      storageError = true;
    }
    publish({data, storageError});
  }
  return update;
}
