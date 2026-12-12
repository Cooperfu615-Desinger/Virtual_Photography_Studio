// Enrollment is a build-time decision. Never fall back to a legacy writer on
// an origin that may already contain a newer collection.
export async function chooseLibraryMode({ enrolled = false, environment = globalThis } = {}) {
  try {
    if (enrolled || environment.localStorage.getItem('vps.savedCardsPersistence') !== null) return 'durable';
    const database = environment.indexedDB;
    if (database?.databases) {
      const list = await database.databases();
      if (list.some(item => item.name === 'vps_saved_cards')) return 'durable';
    }
    return 'legacy';
  } catch {
    return 'blocked';
  }
}
