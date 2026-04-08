// storage-shim.js — drop-in replacement for Claude's window.storage using localStorage
if (typeof window !== 'undefined' && !window.storage) {
  window.storage = {
    get: async (key, shared) => {
      const prefix = shared ? '__shared__:' : '__personal__:';
      const val = localStorage.getItem(prefix + key);
      if (val === null) throw new Error('Key not found: ' + key);
      return { key, value: val, shared: !!shared };
    },
    set: async (key, value, shared) => {
      const prefix = shared ? '__shared__:' : '__personal__:';
      localStorage.setItem(prefix + key, value);
      return { key, value, shared: !!shared };
    },
    delete: async (key, shared) => {
      const prefix = shared ? '__shared__:' : '__personal__:';
      localStorage.removeItem(prefix + key);
      return { key, deleted: true, shared: !!shared };
    },
    list: async (prefix, shared) => {
      const storePrefix = shared ? '__shared__:' : '__personal__:';
      const keys = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k.startsWith(storePrefix)) {
          const realKey = k.slice(storePrefix.length);
          if (!prefix || realKey.startsWith(prefix)) {
            keys.push(realKey);
          }
        }
      }
      return { keys, prefix: prefix || undefined, shared: !!shared };
    }
  };
}
