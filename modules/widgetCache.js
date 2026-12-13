// Simple in-process TTL cache for sidebar widgets (categories, popular posts, instagram).
// Per-process only: with several app instances each keeps its own copy.

const DEFAULT_TTL_MS = 5 * 60 * 1000;

// key -> { expiresAt, promise }
const store = new Map();

/**
 * Returns the cached value for `key`, or calls `loader` and caches its result for `ttlMs`.
 * The pending promise is cached, so concurrent requests on a cold cache share one DB query.
 * A rejected loader is not cached.
 */
const remember = (key, loader, ttlMs = DEFAULT_TTL_MS) => {
  const entry = store.get(key);
  if (entry && entry.expiresAt > Date.now()) {
    return entry.promise;
  }
  const promise = Promise.resolve().then(loader);
  store.set(key, { expiresAt: Date.now() + ttlMs, promise });
  promise.catch(() => {
    // Drop the failed entry unless it has already been replaced
    if (store.get(key)?.promise === promise) {
      store.delete(key);
    }
  });
  return promise;
};

/** Drops all cached widget data; call after any admin change to posts or categories. */
const clear = () => {
  store.clear();
};

module.exports = {
  remember,
  clear
};
