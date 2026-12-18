// Probe a real write before Unity announces that browser saving is available.
window.pcStorageAvailable = 0;
window.pcStorageReady = new Promise(resolve => {
  let settled = false, database;
  const finish = available => {
    if (settled) return;
    settled = true;
    clearTimeout(timeout);
    if (database) database.close();
    window.pcStorageAvailable = available ? 1 : 0;
    resolve(available);
  };
  const timeout = setTimeout(() => finish(false), 5000);
  try {
    const request = indexedDB.open('PCBuilderCards.Capabilities', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('probe');
    request.onerror = () => finish(false);
    request.onblocked = () => finish(false);
    request.onsuccess = () => {
      database = request.result;
      if (settled) { database.close(); return; }
      try {
        const transaction = database.transaction('probe', 'readwrite');
        const store = transaction.objectStore('probe');
        store.put('ok', 'write-test');
        store.delete('write-test');
        transaction.oncomplete = () => finish(true);
        transaction.onerror = transaction.onabort = () => finish(false);
      } catch (_) { finish(false); }
    };
  } catch (_) { finish(false); }
});
