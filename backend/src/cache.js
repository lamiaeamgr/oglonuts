const store = new Map();

export const cacheStats = {
  hits: 0,
  misses: 0,
  sets: 0,
  clears: 0,
  lastClearedAt: null,
};

export function cacheGet(key) {
  if (!store.has(key)) {
    cacheStats.misses += 1;
    return undefined;
  }
  cacheStats.hits += 1;
  return store.get(key);
}

export function cacheSet(key, value) {
  store.set(key, value);
  cacheStats.sets += 1;
}

export function cacheClear() {
  const size = store.size;
  store.clear();
  cacheStats.clears += 1;
  cacheStats.lastClearedAt = new Date().toISOString();
  return { cleared: size, at: cacheStats.lastClearedAt };
}

export function cacheSnapshot() {
  return {
    entries: store.size,
    hits: cacheStats.hits,
    misses: cacheStats.misses,
    sets: cacheStats.sets,
    clears: cacheStats.clears,
    lastClearedAt: cacheStats.lastClearedAt,
    uptimeSec: Math.round(process.uptime()),
    memory: process.memoryUsage(),
  };
}
