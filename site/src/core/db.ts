import type { AnswerEvent } from "./types";

// Local-first storage (cahier 7.3): the answer log, the outbox of events not yet sent, and the sync cursor.
const DB_NAME = "brainquery";

function done<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function open(): Promise<IDBDatabase> {
  const req = indexedDB.open(DB_NAME, 1);
  req.onupgradeneeded = () => {
    req.result.createObjectStore("events", { keyPath: "id" });
    req.result.createObjectStore("outbox", { keyPath: "id" });
    req.result.createObjectStore("meta");
  };
  return done(req);
}

/** Runs fn in one transaction and resolves when it is committed (all writes or none). */
async function tx<T>(stores: string[], mode: IDBTransactionMode, fn: (t: IDBTransaction) => Promise<T> | T): Promise<T> {
  const db = await open();
  try {
    const t = db.transaction(stores, mode);
    const committed = new Promise<void>((resolve, reject) => {
      t.oncomplete = () => resolve();
      t.onerror = t.onabort = () => reject(t.error);
    });
    const result = await fn(t);
    await committed;
    return result;
  } finally {
    db.close();
  }
}

/** A new answer goes to the log and to the outbox atomically. */
export function recordAnswer(event: AnswerEvent): Promise<void> {
  return tx(["events", "outbox"], "readwrite", (t) => {
    t.objectStore("events").put(event);
    t.objectStore("outbox").put(event);
  });
}

export function allEvents(): Promise<AnswerEvent[]> {
  return tx(["events"], "readonly", (t) => done(t.objectStore("events").getAll()));
}

export function pendingEvents(): Promise<AnswerEvent[]> {
  return tx(["outbox"], "readonly", (t) => done(t.objectStore("outbox").getAll()));
}

export function markSent(ids: string[]): Promise<void> {
  return tx(["outbox"], "readwrite", (t) => ids.forEach((id) => t.objectStore("outbox").delete(id)));
}

/** Events read from the server: same id = same answer, so put() is idempotent. */
export function mergeRemote(events: AnswerEvent[]): Promise<void> {
  return tx(["events"], "readwrite", (t) => events.forEach((e) => t.objectStore("events").put(e)));
}

export function getCursor(): Promise<string | undefined> {
  return tx(["meta"], "readonly", (t) => done(t.objectStore("meta").get("cursor")));
}

export function setCursor(receivedAt: string): Promise<void> {
  return tx(["meta"], "readwrite", (t) => {
    t.objectStore("meta").put(receivedAt, "cursor");
  });
}
