function isItemObject(item: StorageItem): item is ItemObject {
  return typeof item === "object" && !Array.isArray(item);
}

/**
 *
 * @param store localStorage, sessionStorage
 * @param item An array of [string, string], where the first index is the storage key and the second index is the storage value
 */
function setStorage(store: Storage, item: StorageItem) {
  if (isItemObject(item)) {
    store.setItem(item["0"], item["1"]);
    return;
  }
  store.setItem(item[0], item[1]);
  return;
}

/**
 *
 * @param store localStorage, sessionStorage
 * @param key
 */
function getStorage(store: Storage, key: string) {
  store.getItem(key);
}

/**
 *
 * @param store localStorage, sessionStorage
 * @param key
 */
function removeItemStorage(store: Storage, key: string) {
  store.removeItem(key);
}

function dir(options?: InspectOptions, ...args: Array<any>) {
  console.dir(...args, options);
}

export { setStorage, getStorage, removeItemStorage, dir };
export default { setStorage, getStorage, removeItemStorage, dir };
