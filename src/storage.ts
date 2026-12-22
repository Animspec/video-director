import { type Project } from "./model.ts";
const db = new Promise<IDBDatabase>((resolve, reject) => {
  const req = indexedDB.open("animspec-director", 1);
  req.onupgradeneeded = () => req.result.createObjectStore("session");
  req.onsuccess = () => resolve(req.result);
  req.onerror = () => reject(req.error);
});
export async function storage(project?: Project) {
  const base = await db;
  return new Promise<Project | undefined>((resolve, reject) => {
    const tx = base.transaction("session", project ? "readwrite" : "readonly");
    const store = tx.objectStore("session");
    const req = project ? store.put(project, "current") : store.get("current");
    tx.oncomplete = () => resolve(project ? undefined : req.result);
    tx.onabort = () => reject(tx.error);
  });
}
